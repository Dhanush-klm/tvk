'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { AnalyticsData } from '@/lib/services/analytics'

export function WardChart({ data }: { data: AnalyticsData['by_ward'] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-1">Top Wards by Complaints</h3>
      <p className="text-xs text-gray-400 mb-4">Top 10 problem areas</p>
      {data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} layout="vertical" barSize={14} margin={{ left: 0, right: 16 }}>
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="ward" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={60} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} cursor={{ fill: '#f9fafb' }} />
            <Bar dataKey="total" name="Complaints" radius={[0, 3, 3, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={i === 0 ? '#B71C1C' : '#fca5a5'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
