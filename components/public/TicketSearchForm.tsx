'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  defaultValue?: string
}

export function TicketSearchForm({ defaultValue = '' }: Props) {
  const [ticketId, setTicketId] = useState(defaultValue)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const t = useTranslations('track')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = ticketId.trim().toUpperCase()
    if (!trimmed) return
    startTransition(() => {
      router.push(`/track?ticket_id=${encodeURIComponent(trimmed)}`)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={ticketId}
        onChange={(e) => setTicketId(e.target.value)}
        placeholder={t('searchPlaceholder')}
        disabled={isPending}
        className="flex-1 border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C] uppercase placeholder:normal-case disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 bg-[#B71C1C] text-white px-5 py-3 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-60"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        {t('trackButton')}
      </button>
    </form>
  )
}
