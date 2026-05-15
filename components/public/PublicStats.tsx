'use client'

import { FileText, Clock, MapPin, CheckCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { PublicStatsResponse } from '@/lib/api/types'

interface Props {
  stats: PublicStatsResponse
}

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
      {items.map(({ icon: Icon, labelKey, value }) => (
        <div key={labelKey} className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <Icon className="w-5 h-5 text-[#B71C1C] mx-auto mb-1" />
          <p className="text-lg font-bold text-gray-800">{value}</p>
          <p className="text-xs text-gray-500">{t(labelKey as Parameters<typeof t>[0])}</p>
        </div>
      ))}
    </div>
  )
}
