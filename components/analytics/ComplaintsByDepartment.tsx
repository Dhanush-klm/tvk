'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { DashboardMetrics } from '@/lib/api/types'

const DEPT_LABEL: Record<string, string> = {
  health:      'Health',
  eb:          'EB',
  pwd:         'PWD',
  metro:       'Metro',
  corporation: 'Corp',
}

interface Props {
  data: DashboardMetrics['by_department']
}

export function ComplaintsByDepartment({ data }: Props) {
  const chartData = data.map((d) => ({
    name: DEPT_LABEL[d.department] ?? d.department,
    count: d.count,
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Complaints by Department</h3>
      {chartData.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barSize={28}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              cursor={{ fill: '#f3f4f6' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {chartData.map((_, i) => (
                <Cell key={i} fill="#B71C1C" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
