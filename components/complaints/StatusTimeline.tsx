import { CheckCircle, Circle } from 'lucide-react'
import type { StatusHistoryEntry, ComplaintStatus } from '@/lib/api/types'
import { format } from 'date-fns'

const STATUS_LABEL: Record<ComplaintStatus, string> = {
  submitted:   'Complaint Submitted',
  assigned:    'Assigned to Officer',
  in_progress: 'Work in Progress',
  escalated:   'Escalated',
  urgent:      'Marked Urgent',
  resolved:    'Resolved',
  closed:      'Closed',
}

const ROLE_LABEL: Record<string, string> = {
  system:    'System',
  citizen:   'Citizen',
  mla_admin: 'MLA Office',
  officer:   'Officer',
  volunteer: 'Volunteer',
}

interface Props {
  history: StatusHistoryEntry[]
  currentStatus: ComplaintStatus
}

export function StatusTimeline({ history, currentStatus }: Props) {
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
            <div className={`pb-6 ${isLast ? '' : ''}`}>
              <p className={`text-sm font-semibold ${isCurrent ? 'text-[#B71C1C]' : 'text-gray-700'}`}>
                {STATUS_LABEL[entry.status] ?? entry.status}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {format(new Date(entry.changed_at), 'd MMM yyyy, h:mm a')}
                {' · '}
                {ROLE_LABEL[entry.changed_by_role] ?? entry.changed_by_role}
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
