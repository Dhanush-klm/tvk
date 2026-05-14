import { createServerClient } from '@/lib/supabase/server'

export interface TransparencyStats {
  total: number
  resolved: number
  in_progress: number
  avg_resolution_days: number | null
  sla_compliance_pct: number | null
  by_department: { department: string; total: number; resolved: number }[]
  by_ward: { ward: string; total: number; resolved: number }[]
  monthly_trend: { month: string; submitted: number; resolved: number }[]
}

export async function getTransparencyStats(): Promise<TransparencyStats> {
  const supabase = createServerClient()

  const [
    { count: total },
    { count: resolved },
    { count: in_progress },
    { count: sla_met },
    { data: allComplaints },
  ] = await Promise.all([
    supabase.from('complaints').select('*', { count: 'exact', head: true }),

    supabase.from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', ['resolved', 'closed']),

    supabase.from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', ['assigned', 'in_progress']),

    supabase.from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', ['resolved', 'closed'])
      .filter('resolved_at', 'lte', 'sla_deadline'),

    supabase.from('complaints')
      .select('department, ward, status, created_at, resolved_at, sla_deadline')
      .order('created_at', { ascending: false }),
  ])

  const rows = allComplaints ?? []

  // Average resolution days
  const resolvedRows = rows.filter((r) => r.resolved_at)
  let avg_resolution_days: number | null = null
  if (resolvedRows.length > 0) {
    const totalDays = resolvedRows.reduce((sum, r) => {
      return sum + (new Date(r.resolved_at).getTime() - new Date(r.created_at).getTime()) / 86400000
    }, 0)
    avg_resolution_days = Math.round(totalDays / resolvedRows.length)
  }

  // SLA compliance
  const sla_compliance_pct = (resolved ?? 0) > 0
    ? Math.round(((sla_met ?? 0) / (resolved ?? 1)) * 100)
    : null

  // By department
  const deptMap = new Map<string, { total: number; resolved: number }>()
  for (const r of rows) {
    const d = deptMap.get(r.department) ?? { total: 0, resolved: 0 }
    d.total++
    if (['resolved', 'closed'].includes(r.status)) d.resolved++
    deptMap.set(r.department, d)
  }
  const by_department = Array.from(deptMap.entries())
    .map(([department, v]) => ({ department, ...v }))
    .sort((a, b) => b.total - a.total)

  // By ward
  const wardMap = new Map<string, { total: number; resolved: number }>()
  for (const r of rows) {
    const w = wardMap.get(r.ward) ?? { total: 0, resolved: 0 }
    w.total++
    if (['resolved', 'closed'].includes(r.status)) w.resolved++
    wardMap.set(r.ward, w)
  }
  const by_ward = Array.from(wardMap.entries())
    .map(([ward, v]) => ({ ward, ...v }))
    .sort((a, b) => b.total - a.total)

  // Monthly trend (last 6 months)
  const monthMap = new Map<string, { submitted: number; resolved: number }>()
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    monthMap.set(key, { submitted: 0, resolved: 0 })
  }
  for (const r of rows) {
    const key = r.created_at.slice(0, 7)
    if (monthMap.has(key)) monthMap.get(key)!.submitted++
    if (r.resolved_at) {
      const rKey = r.resolved_at.slice(0, 7)
      if (monthMap.has(rKey)) monthMap.get(rKey)!.resolved++
    }
  }
  const monthly_trend = Array.from(monthMap.entries()).map(([month, v]) => ({ month, ...v }))

  return {
    total: total ?? 0,
    resolved: resolved ?? 0,
    in_progress: in_progress ?? 0,
    avg_resolution_days,
    sla_compliance_pct,
    by_department,
    by_ward,
    monthly_trend,
  }
}
