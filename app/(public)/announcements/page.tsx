export const revalidate = 60 // revalidate every 60 seconds

import { listBroadcasts } from '@/lib/services/broadcasts'
import { Megaphone, Tag, Calendar } from 'lucide-react'
import type { Broadcast } from '@/lib/api/types'

const CATEGORY_COLOR: Record<string, string> = {
  General:        'bg-gray-100 text-gray-700',
  Health:         'bg-green-100 text-green-700',
  Infrastructure: 'bg-blue-100 text-blue-700',
  Events:         'bg-purple-100 text-purple-700',
  Emergency:      'bg-red-100 text-red-700',
  Notice:         'bg-yellow-100 text-yellow-800',
}

function BroadcastItem({ broadcast }: { broadcast: Broadcast }) {
  const colorClass = CATEGORY_COLOR[broadcast.category] ?? 'bg-gray-100 text-gray-700'
  const isEmergency = broadcast.category === 'Emergency'

  const sentDate = new Date(broadcast.sent_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
  const sentTime = new Date(broadcast.sent_at).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <article className={`bg-white rounded-xl border-2 p-5 ${isEmergency ? 'border-red-300' : 'border-gray-100'}`}>
      {/* Top */}
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isEmergency ? 'bg-red-100' : 'bg-[#FFF8DC]'}`}>
          <Megaphone className={`w-5 h-5 ${isEmergency ? 'text-red-600' : 'text-[#B71C1C]'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${colorClass}`}>
              <Tag className="w-3 h-3" />
              {broadcast.category}
            </span>
            {isEmergency && (
              <span className="text-xs font-bold text-red-600 uppercase tracking-wide">
                Urgent Notice
              </span>
            )}
          </div>
          <h3 className="text-base font-bold text-gray-800 leading-snug">{broadcast.title}</h3>
        </div>
      </div>

      {/* Body */}
      <p className="mt-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line pl-13">
        {broadcast.body}
      </p>

      {/* Footer */}
      <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-400 border-t border-gray-100 pt-3">
        <Calendar className="w-3.5 h-3.5" />
        <span>Posted on {sentDate} at {sentTime}</span>
        <span className="mx-1">·</span>
        <span>TVK Makkal Sevai Office</span>
      </div>
    </article>
  )
}

export default async function AnnouncementsPage() {
  const broadcasts = await listBroadcasts()

  const emergency = broadcasts.filter((b) => b.category === 'Emergency')
  const rest      = broadcasts.filter((b) => b.category !== 'Emergency')

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

      {/* Page header */}
      <div className="text-center space-y-1">
        <div className="w-12 h-12 bg-[#B71C1C] rounded-xl flex items-center justify-center mx-auto mb-3">
          <Megaphone className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800">Announcements</h1>
        <p className="text-sm text-gray-500">
          Official notices and updates from TVK Makkal Sevai constituency office
        </p>
      </div>

      {/* Emergency notices first */}
      {emergency.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-red-600 uppercase tracking-widest">
            Emergency Notices
          </h2>
          {emergency.map((b) => (
            <BroadcastItem key={b.id} broadcast={b} />
          ))}
        </section>
      )}

      {/* All other broadcasts */}
      {rest.length > 0 && (
        <section className="space-y-3">
          {emergency.length > 0 && (
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              General Announcements
            </h2>
          )}
          {rest.map((b) => (
            <BroadcastItem key={b.id} broadcast={b} />
          ))}
        </section>
      )}

      {/* Empty */}
      {broadcasts.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 py-20 text-center">
          <Megaphone className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-400 font-medium">No announcements yet</p>
          <p className="text-xs text-gray-400 mt-1">Check back soon for updates from the office.</p>
        </div>
      )}

      <p className="text-xs text-gray-400 text-center pt-2">
        Tamilaga Vettri Kazhagam — Serving the People
      </p>
    </div>
  )
}
