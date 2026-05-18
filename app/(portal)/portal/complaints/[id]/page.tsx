import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format, isPast } from 'date-fns'
import { ChevronLeft, MapPin, Phone, User, AlertTriangle, UserCheck } from 'lucide-react'
import { getComplaintByTicketId, trackComplaint } from '@/lib/services/complaints'
import { listOfficers } from '@/lib/services/officers'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StatusTimeline } from '@/components/complaints/StatusTimeline'
import { AssignOfficerForm } from '@/components/complaints/AssignOfficerForm'
import { MarkUrgentButton } from '@/components/complaints/MarkUrgentButton'
import { ReviewResolvedForm } from '@/components/complaints/ReviewResolvedForm'

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corporation',
}

const PRIORITY_CLASS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700',
  high:   'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-800',
  low:    'bg-gray-100 text-gray-600',
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function ComplaintDetailPage({ params }: Props) {
  const { id } = await params

  const [complaint, track, officers] = await Promise.all([
    getComplaintByTicketId(id),
    trackComplaint(id),
    listOfficers(),
  ])

  if (!complaint || !track) notFound()

  const slaBreached = isPast(new Date(complaint.sla_deadline)) &&
    !['resolved', 'closed'].includes(complaint.status)

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Back */}
      <Link
        href="/portal/complaints"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#B71C1C] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Complaints
      </Link>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs text-gray-400 mb-1 font-medium">Ticket ID</p>
            <p className="text-xl font-bold font-mono text-[#B71C1C]">{complaint.ticket_id}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${PRIORITY_CLASS[complaint.priority]}`}>
              {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)} Priority
            </span>
            <StatusBadge status={complaint.status} />
          </div>
        </div>

        <h1 className="text-lg font-bold text-gray-800 mb-4">{complaint.title}</h1>

        <p className="text-sm text-gray-600 leading-relaxed mb-4">{complaint.description}</p>

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Department</p>
            <p className="font-medium text-gray-700">{DEPT_LABEL[complaint.department]}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Category</p>
            <p className="font-medium text-gray-700">{complaint.category}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Ward</p>
            <p className="font-medium text-gray-700">{complaint.ward}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Submitted</p>
            <p className="font-medium text-gray-700">{format(new Date(complaint.created_at), 'd MMM yyyy, h:mm a')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">SLA Deadline</p>
            <p className={`font-medium flex items-center gap-1 ${slaBreached ? 'text-red-600' : 'text-gray-700'}`}>
              {slaBreached && <AlertTriangle className="w-3.5 h-3.5" />}
              {format(new Date(complaint.sla_deadline), 'd MMM yyyy')}
            </p>
          </div>
          {complaint.resolved_at && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Resolved</p>
              <p className="font-medium text-gray-700">{format(new Date(complaint.resolved_at), 'd MMM yyyy')}</p>
            </div>
          )}
          {complaint.assigned_officer_name && (
            <div className="col-span-2 sm:col-span-3">
              <p className="text-xs text-gray-400 mb-0.5">Assigned Officer</p>
              <p className="font-medium text-gray-700 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                {complaint.assigned_officer_name}
                {complaint.assigned_officer_dept && (
                  <span className="text-xs text-gray-400 font-normal">— {complaint.assigned_officer_dept}</span>
                )}
              </p>
            </div>
          )}
          {complaint.resolved_at && complaint.assigned_officer_name && (
            <div className="col-span-2 sm:col-span-3">
              <p className="text-xs text-gray-400 mb-0.5">Resolved by</p>
              <p className="font-medium text-green-700 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-green-400" />
                {complaint.assigned_officer_name}
              </p>
            </div>
          )}
        </div>

        {/* Submitter */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-gray-400" />{complaint.submitter_name}</span>
          <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-gray-400" />{complaint.submitter_phone}</span>
          {complaint.door_no && (
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-gray-500 text-xs">Door:</span> {complaint.door_no}
            </span>
          )}
          {(complaint.location_text || complaint.gps_lat) && (
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-gray-400" />
              {complaint.gps_lat ? (
                <a
                  href={`https://maps.google.com/?q=${complaint.gps_lat},${complaint.gps_lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  View on map
                </a>
              ) : complaint.location_text}
            </span>
          )}
        </div>
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left — Timeline */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-5">Status Timeline</h3>
          <StatusTimeline history={track.status_history} currentStatus={complaint.status} />
        </div>

        {/* Right — Actions */}
        <div className="space-y-4">

          {/* Assign Officer */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Assign Officer</h3>
            <AssignOfficerForm
              ticketId={complaint.ticket_id}
              officers={officers}
              currentOfficerId={complaint.assigned_officer_id}
              currentOfficerName={complaint.assigned_officer_name}
            />
          </div>

          {/* Mark Urgent */}
          {complaint.priority !== 'urgent' && !['resolved', 'closed'].includes(complaint.status) && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Escalate Priority</h3>
              <p className="text-xs text-gray-400 mb-3">Sets priority to urgent and tightens SLA to 24 hours. Officer is notified immediately.</p>
              <MarkUrgentButton ticketId={complaint.ticket_id} />
            </div>
          )}

          {/* Review resolved ticket */}
          {complaint.status === 'resolved' && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Review Work</h3>
              <ReviewResolvedForm ticketId={complaint.ticket_id} />
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
