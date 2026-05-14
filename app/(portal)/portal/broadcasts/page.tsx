export const dynamic = 'force-dynamic'

import { listBroadcasts } from '@/lib/services/broadcasts'
import { BroadcastCard } from '@/components/broadcasts/BroadcastCard'
import { Megaphone, Plus } from 'lucide-react'
import Link from 'next/link'

export default async function BroadcastsPage() {
  const broadcasts = await listBroadcasts()

  return (
    <div className="space-y-5 max-w-3xl">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5 text-[#B71C1C]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Broadcasts</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {broadcasts.length === 0
                ? 'No broadcasts sent yet.'
                : `${broadcasts.length} announcement${broadcasts.length > 1 ? 's' : ''} sent`}
            </p>
          </div>
        </div>

        <Link
          href="/portal/broadcasts/new"
          className="flex items-center gap-1.5 px-4 py-2 bg-[#B71C1C] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1212] transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New</span>
        </Link>
      </div>

      {/* Empty state */}
      {broadcasts.length === 0 && (
        <div className="bg-[#FFF8DC] border border-yellow-200 rounded-xl py-16 text-center">
          <Megaphone className="w-8 h-8 text-[#B71C1C] mx-auto mb-3 opacity-60" />
          <p className="text-sm text-gray-600 font-medium">No broadcasts yet</p>
          <p className="text-xs text-gray-400 mt-1">Send your first announcement to citizens.</p>
          <Link
            href="/portal/broadcasts/new"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#B71C1C] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1212] transition"
          >
            <Plus className="w-4 h-4" />
            Send Broadcast
          </Link>
        </div>
      )}

      {/* List */}
      {broadcasts.length > 0 && (
        <div className="space-y-3">
          {broadcasts.map((b) => (
            <BroadcastCard key={b.id} broadcast={b} />
          ))}
        </div>
      )}
    </div>
  )
}
