'use client'

import { useTranslations } from 'next-intl'
import type { ComplaintStatus } from '@/lib/api/types'

const CLASS: Record<ComplaintStatus, string> = {
  submitted:   'bg-gray-100 text-gray-700',
  assigned:    'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  escalated:   'bg-orange-100 text-orange-800',
  urgent:      'bg-red-100 text-red-700',
  resolved:    'bg-green-100 text-green-800',
  closed:      'bg-gray-200 text-gray-600',
}

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const t = useTranslations('status')
  const className = CLASS[status] ?? CLASS.submitted
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}>
      {t(status as Parameters<typeof t>[0])}
    </span>
  )
}
