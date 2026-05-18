'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle, Loader2, MapPin, Calendar } from 'lucide-react'
import { complaintsApi } from '@/lib/api/complaints'
import type { Complaint } from '@/lib/api/types'
import { format } from 'date-fns'

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corporation',
}

interface Props {
  ticket: Complaint
}

export function VerifyWorkCard({ ticket }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<'confirm' | 'reject' | null>(null)
  const [done, setDone] = useState<'confirmed' | 'rejected' | null>(null)

  async function handle(confirmed: boolean) {
    setLoading(confirmed ? 'confirm' : 'reject')
    try {
      await complaintsApi.verifyTicket(ticket.ticket_id, confirmed)
      setDone(confirmed ? 'confirmed' : 'rejected')
      router.refresh()
    } catch {
      // silently ignore
    } finally {
      setLoading(null)
    }
  }

  if (done === 'confirmed') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-green-700">{ticket.ticket_id} — Verified & Closed</p>
          <p className="text-xs text-green-600 mt-0.5">Thank you for confirming. Ticket has been closed.</p>
        </div>
      </div>
    )
  }

  if (done === 'rejected') {
    return (
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3">
        <XCircle className="w-5 h-5 text-orange-600 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-orange-700">{ticket.ticket_id} — Re-opened</p>
          <p className="text-xs text-orange-600 mt-0.5">Officer and MLA admin have been notified.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      {/* Ticket info */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-sm font-bold text-[#B71C1C]">{ticket.ticket_id}</span>
          <span className="text-xs text-gray-400">{DEPT_LABEL[ticket.department] ?? ticket.department}</span>
        </div>
        <p className="text-sm font-semibold text-gray-800">{ticket.title}</p>
        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-400">
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ticket.ward}</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Resolved {ticket.resolved_at ? format(new Date(ticket.resolved_at), 'd MMM yyyy') : '—'}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-500 leading-relaxed border-t border-gray-100 pt-3">
        {ticket.description}
      </p>

      {/* Instructions */}
      <div className="bg-[#FFF8DC] rounded-lg px-3 py-2 text-xs text-[#7F1212]">
        Visit the location and confirm whether the officer's work matches reality.
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={() => handle(true)}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition disabled:opacity-60"
        >
          {loading === 'confirm'
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <CheckCircle2 className="w-4 h-4" />
          }
          {loading === 'confirm' ? 'Confirming…' : 'Work Done ✅'}
        </button>
        <button
          onClick={() => handle(false)}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50 hover:border-red-400 transition disabled:opacity-60"
        >
          {loading === 'reject'
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <XCircle className="w-4 h-4" />
          }
          {loading === 'reject' ? 'Reporting…' : 'Not Done ❌'}
        </button>
      </div>
    </div>
  )
}
