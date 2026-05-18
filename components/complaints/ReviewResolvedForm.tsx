'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, RotateCcw, Loader2 } from 'lucide-react'
import { complaintsApi } from '@/lib/api/complaints'

interface Props {
  ticketId: string
}

export function ReviewResolvedForm({ ticketId }: Props) {
  const router = useRouter()
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState<'close' | 'reopen' | null>(null)
  const [done, setDone] = useState<'closed' | 'reopened' | null>(null)

  async function handleClose() {
    setLoading('close')
    try {
      await complaintsApi.closeTicket(ticketId, note || undefined)
      setDone('closed')
      router.refresh()
    } catch {
      // silently ignore
    } finally {
      setLoading(null)
    }
  }

  async function handleReopen() {
    if (!note.trim()) return
    setLoading('reopen')
    try {
      await complaintsApi.reopenTicket(ticketId, note)
      setDone('reopened')
      router.refresh()
    } catch {
      // silently ignore
    } finally {
      setLoading(null)
    }
  }

  if (done === 'closed') {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-green-700 bg-green-50 px-4 py-3 rounded-lg border border-green-200">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        Ticket closed and archived
      </div>
    )
  }

  if (done === 'reopened') {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-orange-700 bg-orange-50 px-4 py-3 rounded-lg border border-orange-200">
        <RotateCcw className="w-4 h-4 shrink-0" />
        Ticket re-opened — officer notified
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 leading-relaxed">
        Review the officer's work. Close to archive, or re-open if the work is incomplete.
      </p>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        placeholder={`Add a note… (required to re-open, optional to close)`}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
      />

      <button
        onClick={handleClose}
        disabled={loading !== null}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition disabled:opacity-60"
      >
        {loading === 'close'
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : <CheckCircle2 className="w-4 h-4" />
        }
        {loading === 'close' ? 'Closing…' : 'Close & Archive'}
      </button>

      <button
        onClick={handleReopen}
        disabled={loading !== null || !note.trim()}
        title={!note.trim() ? 'Add a note explaining what needs to be redone' : undefined}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-orange-200 text-orange-700 text-sm font-semibold hover:bg-orange-50 hover:border-orange-400 transition disabled:opacity-50"
      >
        {loading === 'reopen'
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : <RotateCcw className="w-4 h-4" />
        }
        {loading === 'reopen' ? 'Re-opening…' : 'Re-open & Reassign'}
      </button>
      {!note.trim() && (
        <p className="text-[10px] text-gray-400 text-center">A note is required to re-open</p>
      )}
    </div>
  )
}
