'use client'

import { useState, useTransition, useRef } from 'react'
import { UserPlus } from 'lucide-react'
import { createOfficerAction } from '@/app/(portal)/portal/officers/actions'

const DEPARTMENTS = [
  { value: 'health',      label: 'Health' },
  { value: 'eb',          label: 'EB (Electricity Board)' },
  { value: 'pwd',         label: 'PWD – Buildings & Roads' },
  { value: 'metro',       label: 'Metro' },
  { value: 'corporation', label: 'Corporation' },
]

export function AddOfficerForm() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await createOfficerAction(formData)
        formRef.current?.reset()
        setOpen(false)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add officer')
      }
    })
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-[#B71C1C] text-white px-4 py-2.5 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors"
      >
        <UserPlus className="w-4 h-4" /> Add Officer
      </button>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Add New Officer</h3>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Full Name <span className="text-red-500">*</span></label>
            <input
              name="name"
              required
              placeholder="Officer name"
              disabled={isPending}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Department <span className="text-red-500">*</span></label>
            <select
              name="department"
              required
              disabled={isPending}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
            <input
              name="phone"
              type="tel"
              placeholder="Mobile number"
              disabled={isPending}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
            <input
              name="email"
              type="email"
              placeholder="Email address"
              disabled={isPending}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 bg-[#B71C1C] text-white px-4 py-2.5 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            {isPending ? 'Adding…' : 'Add Officer'}
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); setError('') }}
            disabled={isPending}
            className="px-4 py-2.5 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
