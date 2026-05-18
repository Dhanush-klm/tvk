'use client'

import { useActionState } from 'react'
import { officerUpdateStatusAction } from '@/app/(portal)/portal/my-tickets/[id]/actions'
import { Loader2, CheckCircle } from 'lucide-react'
import type { ComplaintStatus } from '@/lib/api/types'

const OFFICER_TRANSITIONS: Record<ComplaintStatus, { value: ComplaintStatus; label: string }[]> = {
  received:    [{ value: 'in_progress', label: 'Start Working' }],
  assigned:    [{ value: 'in_progress', label: 'Start Working' }],
  in_progress: [{ value: 'resolved',    label: 'Mark Resolved' }],
  escalated:   [{ value: 'in_progress', label: 'Resume Work' }],
  urgent:      [{ value: 'in_progress', label: 'Resume Work' }],
  resolved:    [{ value: 'closed', label: 'Close Ticket' }],
  closed:      [],
}

interface Props {
  ticketId: string
  currentStatus: ComplaintStatus
}

const initialState = { error: null as string | null, success: false }

export function UpdateProgressForm({ ticketId, currentStatus }: Props) {
  const transitions = OFFICER_TRANSITIONS[currentStatus] ?? []

  const [state, formAction, isPending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => {
      try {
        const status = formData.get('status') as ComplaintStatus
        const note   = (formData.get('note') as string | null) ?? ''
        await officerUpdateStatusAction(ticketId, status, note)
        return { error: null, success: true }
      } catch (err) {
        return { error: (err as Error).message, success: false }
      }
    },
    initialState,
  )

  if (transitions.length === 0) {
    return (
      <p className="text-sm text-gray-400 italic">
        No further actions available for this ticket.
      </p>
    )
  }

  return (
    <form action={formAction} className="space-y-3">
      {state.error && (
        <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{state.error}</p>
      )}
      {state.success && (
        <p className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5" /> Status updated successfully
        </p>
      )}

      {/* Status buttons */}
      <div className="flex flex-col gap-2">
        {transitions.map((t) => (
          <label key={t.value} className="cursor-pointer">
            <input type="radio" name="status" value={t.value} className="sr-only peer" required />
            <span className="block w-full text-center px-4 py-2.5 text-sm font-semibold rounded-lg border-2 border-gray-200 text-gray-600 peer-checked:border-[#B71C1C] peer-checked:bg-[#B71C1C] peer-checked:text-white transition-all">
              {t.label}
            </span>
          </label>
        ))}
      </div>

      {/* Note */}
      <textarea
        name="note"
        rows={3}
        placeholder="Add a progress note (optional)…"
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
      />

      <button
        type="submit"
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#B71C1C] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1212] transition disabled:opacity-60"
      >
        {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
        {isPending ? 'Updating…' : 'Update Progress'}
      </button>
    </form>
  )
}
