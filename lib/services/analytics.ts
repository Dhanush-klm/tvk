import { createServerClient } from '@/lib/supabase/server'
import type { DashboardMetrics } from '@/lib/api/types'

export interface AnalyticsData {
  total: number
  resolved: number
  sla_breached: number
  avg_resolution_days: number | null
  sla_compliance_pct: number | null
  by_department: { department: string; total: number; resolved: number; sla_breached: number }[]
  by_ward: { ward: string; total: number; resolved: number }[]
  top_categories: { category: string; department: string; count: number }[]
  monthly_trend: { month: string; submitted: number; resolved: number }[]
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const supabase = createServerClient()

  const { data: rows } = await supabase
    .from('complaints')
    .select('department, category, ward, status, created_at, resolved_at, sla_deadline')

  const all = rows ?? []
  const now = new Date()

  const isResolved = (s: string) => ['resolved', 'closed'].includes(s)
  const isBreached = (row: { status: string; sla_deadline: string; resolved_at: string | null }) =>
    new Date(row.sla_deadline) < (row.resolved_at ? new Date(row.resolved_at) : now) &&
    !isResolved(row.status) || (row.resolved_at && new Date(row.resolved_at) > new Date(row.sla_deadline))

  // Totals
  const total    = all.length
  const resolved = all.filter((r) => isResolved(r.status)).length
  const sla_breached = all.filter((r) =>
    !isResolved(r.status) && new Date(r.sla_deadline) < now
  ).length

  // Avg resolution days
  const resolvedRows = all.filter((r) => r.resolved_at)
  const avg_resolution_days = resolvedRows.length > 0
    ? Math.round(resolvedRows.reduce((sum, r) => sum + (new Date(r.resolved_at!).getTime() - new Date(r.created_at).getTime()) / 86400000, 0) / resolvedRows.length)
    : null

  // SLA compliance
  const sla_met = all.filter((r) => r.resolved_at && new Date(r.resolved_at) <= new Date(r.sla_deadline)).length
  const sla_compliance_pct = resolved > 0 ? Math.round((sla_met / resolved) * 100) : null

  // By department
  const deptMap = new Map<string, { total: number; resolved: number; sla_breached: number }>()
  for (const r of all) {
    const d = deptMap.get(r.department) ?? { total: 0, resolved: 0, sla_breached: 0 }
    d.total++
    if (isResolved(r.status)) d.resolved++
    if (!isResolved(r.status) && new Date(r.sla_deadline) < now) d.sla_breached++
    deptMap.set(r.department, d)
  }
  const by_department = Array.from(deptMap.entries())
    .map(([department, v]) => ({ department, ...v }))
    .sort((a, b) => b.total - a.total)

  // By ward (top 10)
  const wardMap = new Map<string, { total: number; resolved: number }>()
  for (const r of all) {
    const w = wardMap.get(r.ward) ?? { total: 0, resolved: 0 }
    w.total++
    if (isResolved(r.status)) w.resolved++
    wardMap.set(r.ward, w)
  }
  const by_ward = Array.from(wardMap.entries())
    .map(([ward, v]) => ({ ward, ...v }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)

  // Top categories (top 8)
  const catMap = new Map<string, { department: string; count: number }>()
  for (const r of all) {
    const key = r.category
    const c = catMap.get(key) ?? { department: r.department, count: 0 }
    c.count++
    catMap.set(key, c)
  }
  const top_categories = Array.from(catMap.entries())
    .map(([category, v]) => ({ category, ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  // Monthly trend (last 6 months)
  const monthMap = new Map<string, { submitted: number; resolved: number }>()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    monthMap.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, { submitted: 0, resolved: 0 })
  }
  for (const r of all) {
    const key = r.created_at.slice(0, 7)
    if (monthMap.has(key)) monthMap.get(key)!.submitted++
    if (r.resolved_at) {
      const rKey = r.resolved_at.slice(0, 7)
      if (monthMap.has(rKey)) monthMap.get(rKey)!.resolved++
    }
  }
  const monthly_trend = Array.from(monthMap.entries()).map(([month, v]) => ({ month, ...v }))

  return { total, resolved, sla_breached, avg_resolution_days, sla_compliance_pct, by_department, by_ward, top_categories, monthly_trend }
}

export interface DelayedDepartment {
  department: string
  avg_resolution_days: number | null
  sla_breached: number
  total: number
}

export async function getMostDelayedDepartments(): Promise<DelayedDepartment[]> {
  const supabase = createServerClient()

  const { data: rows } = await supabase
    .from('complaints')
    .select('department, status, created_at, resolved_at, sla_deadline')

  const all = rows ?? []
  const now = new Date()

  const deptMap = new Map<string, { total: number; sla_breached: number; resolution_ms: number[]; }>()

  for (const r of all) {
    const d = deptMap.get(r.department) ?? { total: 0, sla_breached: 0, resolution_ms: [] }
    d.total++
    if (!['resolved', 'closed'].includes(r.status) && new Date(r.sla_deadline) < now) {
      d.sla_breached++
    }
    if (r.resolved_at) {
      d.resolution_ms.push(new Date(r.resolved_at).getTime() - new Date(r.created_at).getTime())
    }
    deptMap.set(r.department, d)
  }

  return Array.from(deptMap.entries())
    .map(([department, v]) => ({
      department,
      total: v.total,
      sla_breached: v.sla_breached,
      avg_resolution_days: v.resolution_ms.length > 0
        ? Math.round(v.resolution_ms.reduce((a, b) => a + b, 0) / v.resolution_ms.length / 86400000)
        : null,
    }))
    .sort((a, b) => (b.avg_resolution_days ?? 0) - (a.avg_resolution_days ?? 0))
}

export interface OfficerResponsivenessData {
  officer_id: string
  officer_name: string
  avg_response_hours: number | null
  ticket_count: number
}

export async function getOfficerResponsiveness(): Promise<OfficerResponsivenessData[]> {
  const supabase = createServerClient()

  const { data: officers } = await supabase
    .from('officers')
    .select('id, name')
    .order('name')

  if (!officers || officers.length === 0) return []

  const { data: complaints } = await supabase
    .from('complaints')
    .select('ticket_id, assigned_officer_id')
    .not('assigned_officer_id', 'is', null)

  if (!complaints || complaints.length === 0) {
    return officers.map((o) => ({ officer_id: o.id, officer_name: o.name, avg_response_hours: null, ticket_count: 0 }))
  }

  const ticketIds = complaints.map((c) => c.ticket_id)

  const { data: history } = await supabase
    .from('status_history')
    .select('complaint_id, to_status, changed_at')
    .in('complaint_id', ticketIds)
    .in('to_status', ['assigned', 'in_progress'])
    .order('changed_at', { ascending: true })

  // officer id → ticket ids
  const officerTickets = new Map<string, string[]>()
  for (const c of complaints) {
    if (!c.assigned_officer_id) continue
    const arr = officerTickets.get(c.assigned_officer_id) ?? []
    arr.push(c.ticket_id)
    officerTickets.set(c.assigned_officer_id, arr)
  }

  // ticket id → sorted history entries
  const ticketHistory = new Map<string, { to_status: string; changed_at: string }[]>()
  for (const h of history ?? []) {
    const arr = ticketHistory.get(h.complaint_id) ?? []
    arr.push(h)
    ticketHistory.set(h.complaint_id, arr)
  }

  function getResponseMs(ticketId: string): number | null {
    const entries = ticketHistory.get(ticketId) ?? []
    let lastAssignedAt: number | null = null
    for (const e of entries) {
      if (e.to_status === 'assigned') lastAssignedAt = new Date(e.changed_at).getTime()
    }
    if (!lastAssignedAt) return null
    for (const e of entries) {
      if (e.to_status === 'in_progress' && new Date(e.changed_at).getTime() > lastAssignedAt) {
        return new Date(e.changed_at).getTime() - lastAssignedAt
      }
    }
    return null
  }

  return officers.map((officer) => {
    const tickets = officerTickets.get(officer.id) ?? []
    const times = tickets.map(getResponseMs).filter((v): v is number => v !== null)
    const avgMs = times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : null
    return {
      officer_id: officer.id,
      officer_name: officer.name,
      ticket_count: tickets.length,
      avg_response_hours: avgMs !== null ? Math.round(avgMs / 360000) / 10 : null,
    }
  })
}

const PENDING_STATUSES = ['received', 'assigned', 'in_progress', 'escalated', 'urgent']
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
