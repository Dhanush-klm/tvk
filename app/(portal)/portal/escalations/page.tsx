export const dynamic = 'force-dynamic'

import { getEscalatedComplaints } from '@/lib/services/escalations'
import { StatusBadge } from '@/components/shared/StatusBadge'
import Link from 'next/link'
import { AlertTriangle, Clock, MapPin } from 'lucide-react'

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corporation',
}

const PRIORITY_CLASS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700',
  high:   'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-800',
  low:    'bg-gray-100 text-gray-600',
}

export default async function EscalationsPage() {
  const complaints = await getEscalatedComplaints()

  return (
    <div className="space-y-5 max-w-4xl">

      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Escalations</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {complaints.length === 0
              ? 'No escalated complaints — all within SLA.'
              : `${complaints.length} complaint${complaints.length > 1 ? 's' : ''} need immediate attention`}
          </p>
        </div>
      </div>

      {/* Empty state */}
      {complaints.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-xl py-16 text-center">
          <p className="text-green-700 font-semibold text-sm">All complaints are within SLA</p>
          <p className="text-green-600 text-xs mt-1">Great work — no escalations at this time.</p>
        </div>
      )}

      {/* Escalated list */}
      {complaints.length > 0 && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <Link
              key={c.ticket_id}
              href={`/portal/complaints/${c.ticket_id}`}
              className="block bg-white rounded-xl border-2 border-red-200 p-4 hover:border-red-400 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm font-bold text-[#B71C1C]">{c.ticket_id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${PRIORITY_CLASS[c.priority]}`}>
                    {c.priority.charAt(0).toUpperCase() + c.priority.slice(1)}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" />
                    {c.days_overdue === 0 ? 'Due today' : `${c.days_overdue}d overdue`}
                  </span>
                </div>
                <StatusBadge status={c.status} />
              </div>

              <p className="text-sm font-semibold text-gray-800 mb-1">{c.title}</p>

              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                <span>{DEPT_LABEL[c.department]} · {c.category}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.ward}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  SLA was {new Date(c.sla_deadline).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <p className="text-xs text-gray-400 mt-1.5">{c.submitter_name} · {c.submitter_phone}</p>
            </Link>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 text-center">
        Auto-escalation runs daily at 2 AM. Tickets past their SLA deadline are automatically marked escalated.
      </p>
    </div>
  )
}
