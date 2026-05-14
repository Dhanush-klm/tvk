'use client'

import { useActionState, useRef } from 'react'
import { createBroadcastAction } from '@/app/(portal)/portal/broadcasts/new/actions'
import { Megaphone, Loader2 } from 'lucide-react'

const CATEGORIES = ['General', 'Health', 'Infrastructure', 'Events', 'Emergency', 'Notice']

const initialState = { error: null as string | null }

export function BroadcastComposer() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, isPending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => {
      try {
        await createBroadcastAction(formData)
        return { error: null }
      } catch (err) {
        return { error: (err as Error).message }
      }
    },
    initialState,
  )

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {state.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Category <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="cursor-pointer">
              <input type="radio" name="category" value={cat} className="sr-only peer" required />
              <span className="inline-block px-3 py-1.5 text-sm rounded-full border border-gray-200 text-gray-600 peer-checked:border-[#B71C1C] peer-checked:bg-[#FFF8DC] peer-checked:text-[#B71C1C] peer-checked:font-semibold transition-all">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1.5">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          maxLength={120}
          placeholder="e.g. Free medical camp on 20 May"
          className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition"
        />
      </div>

      {/* Body */}
      <div>
        <label htmlFor="body" className="block text-sm font-medium text-gray-700 mb-1.5">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          id="body"
          name="body"
          required
          rows={5}
          maxLength={1000}
          placeholder="Write your announcement here…"
          className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#B71C1C]/30 focus:border-[#B71C1C] transition resize-none"
        />
        <p className="text-xs text-gray-400 mt-1">Max 1000 characters</p>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 px-5 py-2.5 bg-[#B71C1C] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1212] transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Megaphone className="w-4 h-4" />
        )}
        {isPending ? 'Sending…' : 'Send Broadcast'}
      </button>
    </form>
  )
}
