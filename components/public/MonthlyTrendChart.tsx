'use client'

import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend, CartesianGrid,
} from 'recharts'
import { useTranslations } from 'next-intl'
import type { TransparencyStats } from '@/lib/services/transparency'
import { format, parseISO } from 'date-fns'

interface Props {
  data: TransparencyStats['monthly_trend']
}

export function MonthlyTrendChart({ data }: Props) {
  const t = useTranslations('chart')

  const chartData = data.map((d) => ({
    ...d,
    label: format(parseISO(`${d.month}-01`), 'MMM yy'),
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{t('monthlyTrend')}</h3>
      {data.every((d) => d.submitted === 0) ? (
        <p className="text-xs text-gray-400 text-center py-8">{t('noData')}</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="submitted" stroke="#B71C1C" strokeWidth={2} dot={false} name={t('submitted')} />
            <Line type="monotone" dataKey="resolved" stroke="#16a34a" strokeWidth={2} dot={false} name={t('resolved')} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
