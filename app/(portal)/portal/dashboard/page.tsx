export const dynamic = 'force-dynamic'

import { DashboardKPIs } from '@/components/analytics/DashboardKPIs'
import { ComplaintsByDepartment } from '@/components/analytics/ComplaintsByDepartment'
import { ComplaintsByWard } from '@/components/analytics/ComplaintsByWard'
import { RecentComplaints } from '@/components/analytics/RecentComplaints'
import { MostDelayedDepartment } from '@/components/analytics/MostDelayedDepartment'
import { OfficerResponsiveness } from '@/components/analytics/OfficerResponsiveness'
import { getDashboardMetrics, getMostDelayedDepartments, getOfficerResponsiveness } from '@/lib/services/analytics'

export default async function DashboardPage() {
  const [metrics, delayedDepts, officerStats] = await Promise.all([
    getDashboardMetrics(),
    getMostDelayedDepartments(),
    getOfficerResponsiveness(),
  ])

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-0.5">Overview of all complaints and activity</p>
      </div>

      {/* KPI cards */}
      <DashboardKPIs metrics={metrics} />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ComplaintsByDepartment data={metrics.by_department} />
        <ComplaintsByWard data={metrics.by_ward} />
      </div>

      {/* Most delayed + Officer responsiveness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MostDelayedDepartment data={delayedDepts} />
        <OfficerResponsiveness data={officerStats} />
      </div>

      {/* Recent complaints */}
      <RecentComplaints complaints={metrics.recent} />
    </div>
  )
}
