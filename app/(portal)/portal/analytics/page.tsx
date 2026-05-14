export const dynamic = 'force-dynamic'

import { getAnalyticsData } from '@/lib/services/analytics'
import { AnalyticsKPIs } from '@/components/analytics/AnalyticsKPIs'
import { TrendChart } from '@/components/analytics/TrendChart'
import { DeptBreakdownChart } from '@/components/analytics/DeptBreakdownChart'
import { WardChart } from '@/components/analytics/WardChart'
import { TopCategoriesTable } from '@/components/analytics/TopCategoriesTable'
import { BarChart2 } from 'lucide-react'

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <div className="space-y-5 max-w-5xl">

      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
          <BarChart2 className="w-5 h-5 text-[#B71C1C]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analytics</h2>
          <p className="text-sm text-gray-500 mt-0.5">Complaint trends, department performance and problem areas</p>
        </div>
      </div>

      {/* KPIs */}
      <AnalyticsKPIs data={data} />

      {/* Trend + Department */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TrendChart data={data.monthly_trend} />
        <DeptBreakdownChart data={data.by_department} />
      </div>

      {/* Ward + Top Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WardChart data={data.by_ward} />
        <TopCategoriesTable data={data.top_categories} />
      </div>

      <p className="text-xs text-gray-400 text-center">
        Data reflects all complaints in the system · Updates on every page load
      </p>
    </div>
  )
}
