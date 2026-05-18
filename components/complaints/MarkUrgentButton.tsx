'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { complaintsApi } from '@/lib/api/complaints'

interface Props {
  ticketId: string
}

export function MarkUrgentButton({ ticketId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleClick() {
    setLoading(true)
    try {
      await complaintsApi.markUrgent(ticketId)
      setDone(true)
      router.refresh()
    } catch {
      // silently ignore — page data will stay unchanged
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-red-600 bg-red-50 px-4 py-3 rounded-lg border border-red-200">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        Marked as Urgent
      </div>
    )
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50 hover:border-red-400 transition-colors disabled:opacity-50"
    >
      {loading
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : <AlertTriangle className="w-4 h-4" />
      }
      {loading ? 'Marking Urgent…' : 'Mark as Urgent'}
    </button>
  )
}
