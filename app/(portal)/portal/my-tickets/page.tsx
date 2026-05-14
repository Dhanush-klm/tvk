export const dynamic = 'force-dynamic'

import { currentUser } from '@clerk/nextjs/server'
import { resolveOfficerForUser } from '@/lib/services/officers'
import { getOfficerComplaints } from '@/lib/services/complaints'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { ClipboardList, Clock, MapPin, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { isPast } from 'date-fns'

const PRIORITY_CLASS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700',
  high:   'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-800',
  low:    'bg-gray-100 text-gray-600',
}

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corporation',
}

export default async function MyTicketsPage() {
  const user = await currentUser()
  if (!user) return null

  const email = user.emailAddresses[0]?.emailAddress ?? ''
  const officer = await resolveOfficerForUser(user.id, email)

  if (!officer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-3">
        <div className="w-14 h-14 bg-yellow-50 rounded-xl flex items-center justify-center">
          <ClipboardList className="w-7 h-7 text-yellow-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Account not linked</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-xs">
            Your login is not linked to an officer record yet. Ask the MLA admin to add your email in the Officers section.
          </p>
        </div>
      </div>
    )
  }

  const complaints = await getOfficerComplaints(officer.id)

  const active   = complaints.filter((c) => !['resolved', 'closed'].includes(c.status))
  const resolved = complaints.filter((c) => c.status === 'resolved')

  return (
    <div className="space-y-5 max-w-3xl">

      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
          <ClipboardList className="w-5 h-5 text-[#B71C1C]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">My Tickets</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {officer.name} · {DEPT_LABEL[officer.department] ?? officer.department}
            {active.length > 0 && ` · ${active.length} active`}
          </p>
        </div>
      </div>

      {/* Empty */}
      {complaints.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
          <ClipboardList className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-400 font-medium">No tickets assigned yet</p>
          <p className="text-xs text-gray-400 mt-1">Tickets assigned to you will appear here.</p>
        </div>
      )}

      {/* Active tickets */}
      {active.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active</h3>
          {active.map((c) => {
            const breached = isPast(new Date(c.sla_deadline)) && !['resolved', 'closed'].includes(c.status)
            return (
              <Link
                key={c.ticket_id}
                href={`/portal/my-tickets/${c.ticket_id}`}
                className={`block bg-white rounded-xl border-2 p-4 hover:shadow-sm transition-all ${breached ? 'border-red-200 hover:border-red-400' : 'border-gray-100 hover:border-gray-300'}`}
              >
                <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-[#B71C1C]">{c.ticket_id}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${PRIORITY_CLASS[c.priority]}`}>
                      {c.priority.charAt(0).toUpperCase() + c.priority.slice(1)}
                    </span>
                    {breached && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> SLA Breached
                      </span>
                    )}
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <p className="text-sm font-semibold text-gray-800 mb-1.5">{c.title}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-400">
                  <span>{DEPT_LABEL[c.department]} · {c.category}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.ward}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    SLA: {new Date(c.sla_deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              </Link>
            )
          })}
        </section>
      )}

      {/* Resolved */}
      {resolved.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Resolved</h3>
          {resolved.map((c) => (
            <Link
              key={c.ticket_id}
              href={`/portal/my-tickets/${c.ticket_id}`}
              className="block bg-white rounded-xl border border-gray-100 p-4 hover:border-gray-300 hover:shadow-sm transition-all opacity-70 hover:opacity-100"
            >
              <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
                <span className="font-mono text-sm font-bold text-gray-400">{c.ticket_id}</span>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-sm font-medium text-gray-600">{c.title}</p>
              <p className="text-xs text-gray-400 mt-1">{c.ward} · {c.category}</p>
            </Link>
          ))}
        </section>
      )}
    </div>
  )
}
