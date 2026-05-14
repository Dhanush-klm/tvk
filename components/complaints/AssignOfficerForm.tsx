'use client'

import { useState, useTransition } from 'react'
import { UserCheck } from 'lucide-react'
import type { Officer } from '@/lib/services/officers'
import { assignOfficerAction } from '@/app/(portal)/portal/complaints/[id]/actions'

interface Props {
  ticketId: string
  officers: Officer[]
  currentOfficerId: string | null
}

export function AssignOfficerForm({ ticketId, officers, currentOfficerId }: Props) {
  const [officerId, setOfficerId] = useState(currentOfficerId ?? '')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess(false)
    startTransition(async () => {
      try {
        await assignOfficerAction(ticketId, officerId)
        setSuccess(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to assign officer')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <select
        value={officerId}
        onChange={(e) => setOfficerId(e.target.value)}
        className="w-full text-sm border border-gray-300 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
        disabled={isPending}
      >
        <option value="">Select an officer…</option>
        {officers.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name} — {o.department}
          </option>
        ))}
      </select>

      {officers.length === 0 && (
        <p className="text-xs text-gray-400">No officers found. Add officers first.</p>
      )}

      <button
        type="submit"
        disabled={isPending || !officerId}
        className="w-full flex items-center justify-center gap-2 bg-[#B71C1C] text-white py-2.5 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-50"
      >
        <UserCheck className="w-4 h-4" />
        {isPending ? 'Assigning…' : 'Assign Officer'}
      </button>

      {error && <p className="text-xs text-red-600">{error}</p>}
      {success && <p className="text-xs text-green-600 font-medium">Officer assigned successfully.</p>}
    </form>
  )
}
