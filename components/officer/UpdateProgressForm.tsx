'use client'

import { useActionState } from 'react'
import { officerUpdateStatusAction } from '@/app/(portal)/portal/my-tickets/[id]/actions'
import { Loader2, CheckCircle, PlayCircle, BadgeCheck, RotateCcw } from 'lucide-react'
import type { ComplaintStatus } from '@/lib/api/types'

interface Transition {
  value: ComplaintStatus
  label: string
  description: string
  notePlaceholder: string
  icon: React.ElementType
}

const OFFICER_TRANSITIONS: Record<ComplaintStatus, Transition | null> = {
  received:    { value: 'in_progress', label: 'Accept & Start Working',  description: 'Tap to confirm you have received this ticket and are starting work.', notePlaceholder: 'Describe your action plan (optional)…',       icon: PlayCircle  },
  assigned:    { value: 'in_progress', label: 'Accept & Start Working',  description: 'Tap to confirm you have received this ticket and are starting work.', notePlaceholder: 'Describe your action plan (optional)…',       icon: PlayCircle  },
  in_progress: { value: 'resolved',    label: 'Mark as Resolved',        description: 'Tap when the issue has been fixed and work is complete.',             notePlaceholder: 'Describe what was done (recommended)…',      icon: BadgeCheck  },
  escalated:   { value: 'in_progress', label: 'Resume Work',             description: 'Tap to resume work on this escalated ticket.',                        notePlaceholder: 'Explain why it was delayed and your plan…',  icon: RotateCcw   },
  urgent:      { value: 'in_progress', label: 'Resume Work',             description: 'This ticket is urgent. Tap to resume work immediately.',              notePlaceholder: 'Explain your immediate action plan…',        icon: RotateCcw   },
  resolved:    null,
  closed:      null,
}

interface Props {
  ticketId: string
  currentStatus: ComplaintStatus
}

const initialState = { error: null as string | null, success: false }

export function UpdateProgressForm({ ticketId, currentStatus }: Props) {
  const transition = OFFICER_TRANSITIONS[currentStatus] ?? null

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

  if (!transition) {
    return (
      <p className="text-sm text-gray-400 italic">No further actions available.</p>
    )
  }

  const Icon = transition.icon

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="status" value={transition.value} />

      {/* What this action does */}
      <p className="text-xs text-gray-500 leading-relaxed">{transition.description}</p>

      {state.error && (
        <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{state.error}</p>
      )}
      {state.success && (
        <p className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5" /> Done! Status updated.
        </p>
      )}

      {/* Note */}
      <textarea
        name="note"
        rows={3}
        placeholder={transition.notePlaceholder}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
      />

      {/* Single clear action button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#B71C1C] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1212] transition disabled:opacity-60"
      >
        {isPending
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : <Icon className="w-4 h-4" />
        }
        {isPending ? 'Updating…' : transition.label}
      </button>
    </form>
  )
}
