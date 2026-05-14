'use client'

import { useState, useTransition } from 'react'
import { RefreshCw } from 'lucide-react'
import type { ComplaintStatus } from '@/lib/api/types'
import { updateStatusAction } from '@/app/(portal)/portal/complaints/[id]/actions'

const NEXT_STATUSES: Record<ComplaintStatus, ComplaintStatus[]> = {
  submitted:   ['assigned', 'in_progress', 'escalated'],
  assigned:    ['in_progress', 'escalated', 'resolved'],
  in_progress: ['resolved', 'escalated'],
  escalated:   ['in_progress', 'urgent', 'resolved'],
  urgent:      ['in_progress', 'resolved'],
  resolved:    ['closed'],
  closed:      [],
}

const STATUS_LABEL: Record<ComplaintStatus, string> = {
  submitted:   'Submitted',
  assigned:    'Assigned',
  in_progress: 'In Progress',
  escalated:   'Escalated',
  urgent:      'Urgent',
  resolved:    'Resolved',
  closed:      'Closed',
}

interface Props {
  ticketId: string
  currentStatus: ComplaintStatus
}

export function StatusUpdateForm({ ticketId, currentStatus }: Props) {
  const nextStatuses = NEXT_STATUSES[currentStatus] ?? []
  const [status, setStatus] = useState<ComplaintStatus | ''>('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  if (nextStatuses.length === 0) {
    return <p className="text-xs text-gray-400">This complaint is closed — no further updates possible.</p>
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!status) return
    setError('')
    setSuccess(false)
    startTransition(async () => {
      try {
        await updateStatusAction(ticketId, status as ComplaintStatus, note)
        setSuccess(true)
        setNote('')
        setStatus('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update status')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
        className="w-full text-sm border border-gray-300 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
        disabled={isPending}
      >
        <option value="">Change status to…</option>
        {nextStatuses.map((s) => (
          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
        ))}
      </select>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add a note (optional)"
        rows={2}
        disabled={isPending}
        className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#B71C1C] resize-none"
      />

      <button
        type="submit"
        disabled={isPending || !status}
        className="w-full flex items-center justify-center gap-2 bg-gray-800 text-white py-2.5 rounded-md text-sm font-semibold hover:bg-gray-900 transition-colors disabled:opacity-50"
      >
        <RefreshCw className="w-4 h-4" />
        {isPending ? 'Updating…' : 'Update Status'}
      </button>

      {error && <p className="text-xs text-red-600">{error}</p>}
      {success && <p className="text-xs text-green-600 font-medium">Status updated successfully.</p>}
    </form>
  )
}
