'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts'
import type { AnalyticsData } from '@/lib/services/analytics'

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corp',
}

export function DeptBreakdownChart({ data }: { data: AnalyticsData['by_department'] }) {
  const chartData = data.map((d) => ({
    name: DEPT_LABEL[d.department] ?? d.department,
    Total: d.total,
    Resolved: d.resolved,
    Breached: d.sla_breached,
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">By Department</h3>
      {chartData.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barSize={16}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} cursor={{ fill: '#f9fafb' }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Total"    fill="#B71C1C" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Resolved" fill="#16a34a" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Breached" fill="#f97316" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
