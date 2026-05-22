'use client'

import { useState } from 'react'
import { CategorySelector } from '@/components/complaints/CategorySelector'
import { submitOnBehalfAction } from '@/app/(portal)/portal/submit-behalf/actions'
import { CheckCircle, Loader2, Copy } from 'lucide-react'
import type { Department, SubmitComplaintResponse } from '@/lib/api/types'
import { AREA_KEYS, AREA_EN_VALUES } from '@/lib/constants/areas'

export function SubmitOnBehalfForm({ volunteerName }: { volunteerName: string }) {
  const [department, setDepartment] = useState<Department | ''>('')
  const [category, setCategory]     = useState('')
  const [isPending, setIsPending]   = useState(false)
  const [error, setError]           = useState('')
  const [receipt, setReceipt]       = useState<SubmitComplaintResponse | null>(null)
  const [copied, setCopied]         = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setIsPending(true)

    const formData = new FormData(e.currentTarget)
    formData.set('department', department)
    formData.set('category', category)

    try {
      const result = await submitOnBehalfAction(formData)
      setReceipt(result)
      ;(e.target as HTMLFormElement).reset()
      setDepartment('')
      setCategory('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setIsPending(false)
    }
  }

  function copyTicketId() {
    if (!receipt) return
    navigator.clipboard.writeText(receipt.ticket_id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (receipt) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-4">
        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle className="w-7 h-7 text-green-600" />
        </div>
        <div>
          <p className="text-base font-bold text-gray-800">Complaint Submitted!</p>
          <p className="text-sm text-gray-500 mt-1">Share the ticket ID with the citizen</p>
        </div>
        <div className="bg-[#FFF8DC] border border-yellow-200 rounded-xl p-4">
          <p className="text-xs text-gray-500 mb-1">Ticket ID</p>
          <p className="text-2xl font-bold font-mono text-[#B71C1C] tracking-wider">{receipt.ticket_id}</p>
          <button
            onClick={copyTicketId}
            className="mt-2 flex items-center gap-1.5 mx-auto text-xs text-gray-500 hover:text-[#B71C1C] transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? 'Copied!' : 'Copy ID'}
          </button>
        </div>
        <div className="flex gap-2 justify-center text-xs text-gray-500">
          <span className="capitalize bg-gray-100 px-2 py-1 rounded">{receipt.priority} priority</span>
          <span className="bg-gray-100 px-2 py-1 rounded">
            SLA: {new Date(receipt.sla_deadline).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })}
          </span>
        </div>
        <button
          onClick={() => setReceipt(null)}
          className="w-full py-3 bg-[#B71C1C] text-white rounded-lg text-sm font-semibold hover:bg-[#7F1212] transition-colors"
        >
          Submit Another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
      <p className="text-xs text-gray-400">
        Submitted by volunteer: <span className="font-semibold text-gray-600">{volunteerName}</span>
      </p>

      {/* Citizen details */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700">Citizen Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Citizen Name <span className="text-red-500">*</span>
            </label>
            <input
              name="submitter_name" required placeholder="Full name" disabled={isPending}
              className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Phone <span className="text-red-500">*</span>
            </label>
            <input
              name="submitter_phone" type="tel" required placeholder="Mobile number" disabled={isPending}
              className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Area <span className="text-red-500">*</span>
          </label>
          <select
            name="ward" required disabled={isPending}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
          >
            <option value="">Select area in Maduravoyal</option>
            {AREA_KEYS.map((key) => (
              <option key={key} value={AREA_EN_VALUES[key]}>{AREA_EN_VALUES[key]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaint details */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700">Complaint Details</h3>

        <CategorySelector
          department={department}
          category={category}
          onDepartmentChange={(d) => { setDepartment(d); setCategory('') }}
          onCategoryChange={setCategory}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            name="title" required placeholder="Brief title of the issue" disabled={isPending}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description" required rows={4} placeholder="Describe the issue in detail…" disabled={isPending}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
          <input
            name="location_text" placeholder="Landmark or address (optional)" disabled={isPending}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
          />
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      <button
        type="submit" disabled={isPending}
        className="w-full flex items-center justify-center gap-2 bg-[#B71C1C] text-white py-3.5 rounded-lg text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-60"
      >
        {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
        {isPending ? 'Submitting…' : 'Submit Complaint'}
      </button>
    </form>
  )
}
