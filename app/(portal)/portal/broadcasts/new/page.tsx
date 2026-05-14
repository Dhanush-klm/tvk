import { BroadcastComposer } from '@/components/broadcasts/BroadcastComposer'
import { Megaphone, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NewBroadcastPage() {
  return (
    <div className="max-w-2xl space-y-5">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/portal/broadcasts"
          className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-500"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5 text-[#B71C1C]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">New Broadcast</h2>
            <p className="text-sm text-gray-500 mt-0.5">Send an announcement to citizens</p>
          </div>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <BroadcastComposer />
      </div>
    </div>
  )
}
