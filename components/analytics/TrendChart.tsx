'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface Props {
  data: { month: string; submitted: number; resolved: number }[]
}

export function TrendChart({ data }: Props) {
  const chartData = data.map((d) => ({
    ...d,
    month: new Date(d.month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly Trend</h3>
      {chartData.every((d) => d.submitted === 0) ? (
        <p className="text-xs text-gray-400 text-center py-8">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="submitted" stroke="#B71C1C" strokeWidth={2} dot={{ r: 3 }} name="Submitted" />
            <Line type="monotone" dataKey="resolved"  stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} name="Resolved" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
