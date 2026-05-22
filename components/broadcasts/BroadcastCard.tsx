import { Megaphone, Calendar, Tag } from 'lucide-react'
import type { Broadcast } from '@/lib/api/types'

const CATEGORY_COLOR: Record<string, string> = {
  General:        'bg-gray-100 text-gray-700',
  Health:         'bg-green-100 text-green-700',
  Infrastructure: 'bg-blue-100 text-blue-700',
  Events:         'bg-purple-100 text-purple-700',
  Emergency:      'bg-red-100 text-red-700',
  Notice:         'bg-yellow-100 text-yellow-800',
}

interface Props {
  broadcast: Broadcast
}

export function BroadcastCard({ broadcast }: Props) {
  const colorClass = CATEGORY_COLOR[broadcast.category] ?? 'bg-gray-100 text-gray-700'
  const sentDate = new Date(broadcast.sent_at).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric',
  })
  const sentTime = new Date(broadcast.sent_at).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
  })

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 hover:shadow-sm transition-all">
      {/* Top row */}
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#FFF8DC] flex items-center justify-center shrink-0 mt-0.5">
          <Megaphone className="w-4 h-4 text-[#B71C1C]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${colorClass}`}>
              <Tag className="w-3 h-3" />
              {broadcast.category}
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-800 leading-snug">{broadcast.title}</p>
        </div>
      </div>

      {/* Body */}
      <p className="mt-2.5 text-sm text-gray-600 leading-relaxed line-clamp-3 pl-12">
        {broadcast.body}
      </p>

      {/* Footer */}
      <div className="mt-3 pl-12 flex items-center gap-1 text-xs text-gray-400">
        <Calendar className="w-3 h-3" />
        <span>{sentDate} · {sentTime}</span>
      </div>
    </div>
  )
}
