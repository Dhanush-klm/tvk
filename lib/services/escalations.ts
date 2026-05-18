import { createServerClient } from '@/lib/supabase/server'
import type { Complaint } from '@/lib/api/types'
import { createNotification } from './notifications'

const OPEN_STATUSES = ['received', 'assigned', 'in_progress']

export interface EscalatedComplaint extends Complaint {
  days_overdue: number
}

export async function getEscalatedComplaints(): Promise<EscalatedComplaint[]> {
  const supabase = createServerClient()
  const now = new Date().toISOString()

  // Tickets that are explicitly escalated/urgent OR past SLA and still open
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .or(
      `status.in.(escalated,urgent),and(sla_deadline.lt.${now},status.in.(${OPEN_STATUSES.join(',')}))`,
    )
    .order('sla_deadline', { ascending: true })

  if (error) throw new Error(error.message)

  const rows = data ?? []
  return rows.map((c) => ({
    ...c,
    days_overdue: Math.max(
      0,
      Math.floor((Date.now() - new Date(c.sla_deadline).getTime()) / 86400000),
    ),
  }))
}

export async function autoEscalateBreached(): Promise<number> {
  const supabase = createServerClient()
  const now = new Date().toISOString()

  // Find open tickets past their SLA deadline
  const { data: breached } = await supabase
    .from('complaints')
    .select('ticket_id, status')
    .in('status', OPEN_STATUSES)
    .lt('sla_deadline', now)

  if (!breached || breached.length === 0) return 0

  // Update each to escalated and write status_history
  for (const c of breached) {
    await supabase
      .from('complaints')
      .update({ status: 'escalated', escalated_at: now })
      .eq('ticket_id', c.ticket_id)

    await supabase.from('status_history').insert({
      complaint_id: c.ticket_id,
      from_status: c.status,
      to_status: 'escalated',
      changed_by_role: 'system',
      note: 'Auto-escalated: SLA deadline breached',
    })

    await createNotification(
      'mla_admin',
      `Ticket ${c.ticket_id} auto-escalated: SLA deadline breached.`,
    )
  }

  return breached.length
}
