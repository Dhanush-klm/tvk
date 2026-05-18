'use client'

import { FileText, Clock, MapPin, CheckCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { PublicStatsResponse } from '@/lib/api/types'

interface Props {
  stats: PublicStatsResponse
}

const cardStyles = [
  { bg: 'bg-red-50', border: 'border-red-100', icon: 'text-[#B71C1C]', value: 'text-[#B71C1C]' },
  { bg: 'bg-green-50', border: 'border-green-100', icon: 'text-green-600', value: 'text-green-700' },
  { bg: 'bg-yellow-50', border: 'border-yellow-100', icon: 'text-yellow-600', value: 'text-yellow-700' },
  { bg: 'bg-blue-50', border: 'border-blue-100', icon: 'text-blue-600', value: 'text-blue-700' },
]

export function PublicStats({ stats }: Props) {
  const t = useTranslations('stats')

  const items = [
    {
      icon: FileText,
      labelKey: 'complaintsReceived',
      value: stats.total_complaints.toLocaleString(),
    },
    {
      icon: CheckCircle,
      labelKey: 'resolved',
      value: stats.resolved_complaints.toLocaleString(),
    },
    {
      icon: Clock,
      labelKey: 'avgResolution',
      value: stats.avg_resolution_days != null ? t('days', { count: stats.avg_resolution_days }) : '—',
    },
    {
      icon: MapPin,
      labelKey: 'wardsCovered',
      value: stats.wards_covered.toString(),
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
      {items.map(({ icon: Icon, labelKey, value }, i) => {
        const style = cardStyles[i]
        return (
          <div
            key={labelKey}
            className={`${style.bg} rounded-xl border ${style.border} p-5 text-center shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm mb-3`}>
              <Icon className={`w-5 h-5 ${style.icon}`} />
            </div>
            <p className={`text-2xl font-extrabold ${style.value} leading-none mb-1`}>{value}</p>
            <p className="text-xs text-gray-500 font-medium">{t(labelKey as Parameters<typeof t>[0])}</p>
          </div>
        )
      })}
    </div>
  )
}
