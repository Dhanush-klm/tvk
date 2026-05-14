import Link from 'next/link'
import { formatDistanceToNow, isPast } from 'date-fns'
import { MapPin, Clock, AlertTriangle, UserCheck } from 'lucide-react'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { Complaint } from '@/lib/api/types'

const DEPT_LABEL: Record<string, string> = {
  health:      'Health',
  eb:          'EB',
  pwd:         'PWD',
  metro:       'Metro',
  corporation: 'Corporation',
}

const PRIORITY_CLASS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700',
  high:   'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-800',
  low:    'bg-gray-100 text-gray-600',
}

interface Props {
  complaint: Complaint
}

export function ComplaintCard({ complaint }: Props) {
  const slaBreached = isPast(new Date(complaint.sla_deadline)) &&
    !['resolved', 'closed'].includes(complaint.status)

  return (
    <Link
      href={`/portal/complaints/${complaint.ticket_id}`}
      className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-[#B71C1C] hover:shadow-sm transition-all"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono font-semibold text-[#B71C1C]">{complaint.ticket_id}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${PRIORITY_CLASS[complaint.priority]}`}>
            {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}
          </span>
          {slaBreached && (
            <span className="flex items-center gap-1 text-xs text-red-600 font-semibold">
              <AlertTriangle className="w-3 h-3" /> SLA Breached
            </span>
          )}
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      {/* Title */}
      <p className="text-sm font-semibold text-gray-800 mb-1 line-clamp-1">{complaint.title}</p>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
        <span>{DEPT_LABEL[complaint.department]} · {complaint.category}</span>
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />{complaint.ward}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatDistanceToNow(new Date(complaint.created_at), { addSuffix: true })}
        </span>
      </div>

      {/* Submitter */}
      <p className="text-xs text-gray-400 mt-1.5">{complaint.submitter_name} · {complaint.submitter_phone}</p>

      {/* Assigned officer */}
      {complaint.assigned_officer_name && (
        <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
          <UserCheck className="w-3 h-3" />
          {complaint.assigned_officer_name}
        </p>
      )}
    </Link>
  )
}
