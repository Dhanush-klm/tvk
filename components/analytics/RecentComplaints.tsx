import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { DashboardMetrics } from '@/lib/api/types'

const DEPT_LABEL: Record<string, string> = {
  health:      'Health',
  eb:          'EB',
  pwd:         'PWD',
  metro:       'Metro',
  corporation: 'Corporation',
}

const PRIORITY_CLASS: Record<string, string> = {
  urgent: 'text-red-600 font-semibold',
  high:   'text-orange-600 font-semibold',
  medium: 'text-yellow-700',
  low:    'text-gray-500',
}

interface Props {
  complaints: DashboardMetrics['recent']
}

export function RecentComplaints({ complaints }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-4 sm:px-5 py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">Recent Complaints</h3>
      </div>

      {complaints.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-10">No complaints yet</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {complaints.map((c) => (
            <Link
              key={c.ticket_id}
              href={`/portal/complaints/${c.ticket_id}`}
              className="flex items-start gap-3 px-4 sm:px-5 py-3.5 hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono text-[#B71C1C] font-semibold">{c.ticket_id}</span>
                  <span className={`text-xs ${PRIORITY_CLASS[c.priority] ?? ''}`}>
                    {c.priority.charAt(0).toUpperCase() + c.priority.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-gray-800 font-medium truncate mt-0.5">{c.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {DEPT_LABEL[c.department]} · {c.ward} · {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                </p>
              </div>
              <StatusBadge status={c.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
