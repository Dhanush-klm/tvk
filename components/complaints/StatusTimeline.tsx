'use client'

import { CheckCircle, Circle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { StatusHistoryEntry, ComplaintStatus } from '@/lib/api/types'
import { formatIST } from '@/lib/utils'

interface Props {
  history: StatusHistoryEntry[]
  currentStatus: ComplaintStatus
}

export function StatusTimeline({ history, currentStatus }: Props) {
  const t = useTranslations('timeline')

  return (
    <div className="space-y-0">
      {history.map((entry, i) => {
        const isLast = i === history.length - 1
        const isCurrent = isLast && entry.status === currentStatus

        return (
          <div key={i} className="flex gap-4">
            {/* Line + dot */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                isCurrent
                  ? 'bg-[#B71C1C] text-white'
                  : 'bg-green-100 text-green-600'
              }`}>
                {isCurrent
                  ? <Circle className="w-4 h-4 fill-white" />
                  : <CheckCircle className="w-4 h-4" />
                }
              </div>
              {!isLast && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
            </div>

            {/* Content */}
            <div className="pb-6">
              <p className={`text-sm font-semibold ${isCurrent ? 'text-[#B71C1C]' : 'text-gray-700'}`}>
                {t(entry.status as Parameters<typeof t>[0]) ?? entry.status}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatIST(entry.changed_at, true)}
                {' · '}
                {t(`roles.${entry.changed_by_role}` as Parameters<typeof t>[0]) ?? entry.changed_by_role}
              </p>
              {entry.note && (
                <p className="text-xs text-gray-600 mt-1 bg-gray-50 rounded px-2 py-1">
                  {entry.note}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
