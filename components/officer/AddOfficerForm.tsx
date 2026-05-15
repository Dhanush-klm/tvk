'use client'

import { useState, useTransition, useRef } from 'react'
import { UserPlus, X } from 'lucide-react'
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

  function handleClose() {
    setOpen(false)
    setError('')
    formRef.current?.reset()
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-[#B71C1C] text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#7F1212] transition-colors shrink-0"
      >
        <UserPlus className="w-4 h-4" /> Add Officer
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={handleClose}
          />

          {/* Panel */}
          <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-xl z-10 max-h-[90vh] overflow-y-auto">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-800">Add New Officer</h3>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form ref={formRef} onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  name="name"
                  required
                  placeholder="Officer name"
                  disabled={isPending}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Department <span className="text-red-500">*</span>
                </label>
                <select
                  name="department"
                  required
                  disabled={isPending}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                <input
                  name="phone"
                  type="tel"
                  placeholder="Mobile number"
                  disabled={isPending}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Email address"
                  disabled={isPending}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Min. 8 characters"
                  disabled={isPending}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#B71C1C] text-white py-3 rounded-lg text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  {isPending ? 'Adding…' : 'Add Officer'}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isPending}
                  className="px-5 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors border border-gray-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
