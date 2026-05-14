import { createServerClient } from '@/lib/supabase/server'
import type { DashboardMetrics } from '@/lib/api/types'

const PENDING_STATUSES = ['submitted', 'assigned', 'in_progress', 'escalated', 'urgent']
const RESOLVED_STATUSES = ['resolved', 'closed']

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = createServerClient()

  const [
    { count: total },
    { count: pending },
    { count: resolved },
    { count: sla_breached },
    { data: byDept },
    { data: byWard },
    { data: recent },
  ] = await Promise.all([
    supabase.from('complaints').select('*', { count: 'exact', head: true }),

    supabase.from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', PENDING_STATUSES),

    supabase.from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', RESOLVED_STATUSES),

    supabase.from('complaints')
      .select('*', { count: 'exact', head: true })
      .lt('sla_deadline', new Date().toISOString())
      .not('status', 'in', `(${RESOLVED_STATUSES.join(',')})`),

    supabase.from('complaints')
      .select('department')
      .order('department'),

    supabase.from('complaints')
      .select('ward')
      .order('ward'),

    supabase.from('complaints')
      .select('ticket_id, title, department, ward, status, priority, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  // Group by department
  const deptMap = new Map<string, number>()
  for (const row of byDept ?? []) {
    deptMap.set(row.department, (deptMap.get(row.department) ?? 0) + 1)
  }

  // Group by ward
  const wardMap = new Map<string, number>()
  for (const row of byWard ?? []) {
    wardMap.set(row.ward, (wardMap.get(row.ward) ?? 0) + 1)
  }

  return {
    total: total ?? 0,
    pending: pending ?? 0,
    resolved: resolved ?? 0,
    sla_breached: sla_breached ?? 0,
    by_department: Array.from(deptMap.entries())
      .map(([department, count]) => ({ department: department as DashboardMetrics['by_department'][0]['department'], count }))
      .sort((a, b) => b.count - a.count),
    by_ward: Array.from(wardMap.entries())
      .map(([ward, count]) => ({ ward, count }))
      .sort((a, b) => b.count - a.count),
    recent: recent ?? [],
  }
}
