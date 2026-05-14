import { TicketSearchForm } from '@/components/public/TicketSearchForm'
import { StatusTimeline } from '@/components/complaints/StatusTimeline'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { trackComplaint } from '@/lib/services/complaints'
import { getMediaSignedUrls } from '@/lib/services/uploads'
import { MapPin, Calendar, Building2, Tag, AlertCircle, ImageIcon } from 'lucide-react'
import { format, isPast } from 'date-fns'

const DEPT_LABEL: Record<string, string> = {
  health:      'Health',
  eb:          'Electricity Board',
  pwd:         'PWD – Buildings & Roads',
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
  searchParams: Promise<{ ticket_id?: string }>
}

export default async function TrackPage({ searchParams }: Props) {
  const { ticket_id } = await searchParams
  const ticketId = ticket_id?.trim().toUpperCase()

  const complaint = ticketId ? await trackComplaint(ticketId).catch(() => null) : null
  const slaBreached = complaint ? isPast(new Date(complaint.sla_deadline)) && !['resolved', 'closed'].includes(complaint.status) : false

  const mediaWithUrls = complaint?.media?.length
    ? await getMediaSignedUrls(complaint.media)
    : []
  const photos = mediaWithUrls.filter((m) => ['photo', 'before', 'proof'].includes(m.type))

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Track Your Complaint</h1>
        <p className="text-sm text-gray-500">Enter your ticket ID to see the current status</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6">
        <TicketSearchForm defaultValue={ticketId ?? ''} />
      </div>

      {/* No search yet */}
      {!ticketId && (
        <div className="text-center py-12 text-gray-400">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Your ticket ID was shown after submitting your complaint.</p>
          <p className="text-xs mt-1">Format: TVK-EB-2026-001234</p>
        </div>
      )}

      {/* Not found */}
      {ticketId && !complaint && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-red-700">Ticket not found</p>
          <p className="text-xs text-red-500 mt-1">Check the ID and try again. IDs are case-insensitive.</p>
        </div>
      )}

      {/* Complaint found */}
      {complaint && (
        <div className="space-y-4">
          {/* Ticket ID + Status */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Ticket ID</p>
                <p className="text-xl font-bold text-[#B71C1C] font-mono">{complaint.ticket_id}</p>
              </div>
              <StatusBadge status={complaint.status} />
            </div>

            <h2 className="text-base font-semibold text-gray-800 mb-3">{complaint.title}</h2>

            <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-gray-400" />
                {DEPT_LABEL[complaint.department] ?? complaint.department}
              </div>
              <div className="flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gray-400" />
                {complaint.category}
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                {complaint.ward}
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${PRIORITY_CLASS[complaint.priority] ?? ''}`}>
                  {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)} Priority
                </span>
              </div>
            </div>

            {/* SLA */}
            <div className={`mt-4 flex items-center gap-2 text-xs rounded-md px-3 py-2 ${
              slaBreached ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-600'
            }`}>
              <Calendar className="w-3.5 h-3.5" />
              {slaBreached
                ? `SLA breached — deadline was ${format(new Date(complaint.sla_deadline), 'd MMM yyyy')}`
                : `Expected resolution by ${format(new Date(complaint.sla_deadline), 'd MMM yyyy')}`
              }
            </div>

            {/* Location */}
            {(complaint.location_text || (complaint.gps_lat && complaint.gps_lng)) && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                <MapPin className="w-3.5 h-3.5" />
                {complaint.gps_lat && complaint.gps_lng ? (
                  <a
                    href={`https://maps.google.com/?q=${complaint.gps_lat},${complaint.gps_lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    View on map
                  </a>
                ) : complaint.location_text}
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Status Timeline</h3>
            <StatusTimeline history={complaint.status_history} currentStatus={complaint.status} />
          </div>

          {/* Photos */}
          {photos.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <ImageIcon className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-semibold text-gray-700">Photos</h3>
              </div>

              {/* Citizen photos */}
              {photos.filter((p) => p.type === 'photo').length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Submitted by citizen</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {photos.filter((p) => p.type === 'photo').map((p) => (
                      <a key={p.storage_path} href={p.url} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.url} alt="Complaint photo" className="w-full h-28 object-cover rounded-lg border border-gray-100 hover:opacity-90 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Before photos */}
              {photos.filter((p) => p.type === 'before').length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-blue-500 uppercase tracking-wide mb-2">Before work</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {photos.filter((p) => p.type === 'before').map((p) => (
                      <a key={p.storage_path} href={p.url} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.url} alt="Before photo" className="w-full h-28 object-cover rounded-lg border border-blue-100 hover:opacity-90 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* After / proof photos */}
              {photos.filter((p) => p.type === 'proof').length > 0 && (
                <div>
                  <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-2">After work — officer proof</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {photos.filter((p) => p.type === 'proof').map((p) => (
                      <a key={p.storage_path} href={p.url} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.url} alt="Officer proof photo" className="w-full h-28 object-cover rounded-lg border border-green-100 hover:opacity-90 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submitted on */}
          <p className="text-center text-xs text-gray-400">
            Submitted on {format(new Date(complaint.created_at), 'd MMM yyyy, h:mm a')}
          </p>
        </div>
      )}
    </div>
  )
}

function Search({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8" strokeWidth={2} />
      <path d="m21 21-4.35-4.35" strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}
