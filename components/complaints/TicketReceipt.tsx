import { CheckCircle, Copy } from 'lucide-react'
import type { SubmitComplaintResponse } from '@/lib/api/types'
import Link from 'next/link'

interface Props {
  result: SubmitComplaintResponse
  onReset: () => void
}

export function TicketReceipt({ result, onReset }: Props) {
  async function copyTicketId() {
    await navigator.clipboard.writeText(result.ticket_id)
  }

  return (
    <div className="flex flex-col items-center text-center py-10 px-6 space-y-6">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle className="w-9 h-9 text-green-600" />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-800">Complaint Submitted!</h2>
        <p className="text-gray-500 mt-1 text-sm">Your complaint has been received. Save your ticket ID.</p>
      </div>

      <div className="bg-[#FFF8DC] border-2 border-[#FFD700] rounded-xl px-8 py-5 w-full max-w-sm">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Your Ticket ID</p>
        <p className="text-3xl font-bold text-[#B71C1C] tracking-wider">{result.ticket_id}</p>
        <button
          onClick={copyTicketId}
          className="mt-3 flex items-center gap-1.5 text-sm text-[#B71C1C] hover:underline mx-auto"
        >
          <Copy className="w-3.5 h-3.5" /> Copy ticket ID
        </button>
      </div>

      <div className="text-sm text-gray-600 space-y-1">
        <p>Priority: <span className="font-semibold capitalize">{result.priority}</span></p>
        <p>
          Expected resolution by:{' '}
          <span className="font-semibold">
            {new Date(result.sla_deadline).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </span>
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
        <Link
          href={`/track?id=${result.ticket_id}`}
          className="flex-1 bg-[#B71C1C] text-white py-2.5 rounded-md text-sm font-semibold text-center hover:bg-[#7F1212] transition-colors"
        >
          Track My Complaint
        </Link>
        <button
          onClick={onReset}
          className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Submit Another
        </button>
      </div>
    </div>
  )
}
