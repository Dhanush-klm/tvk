'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  defaultValue?: string
}

export function TicketSearchForm({ defaultValue = '' }: Props) {
  const [ticketId, setTicketId] = useState(defaultValue)
  const router = useRouter()
  const t = useTranslations('track')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = ticketId.trim().toUpperCase()
    if (!trimmed) return
    router.push(`/track?ticket_id=${encodeURIComponent(trimmed)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={ticketId}
        onChange={(e) => setTicketId(e.target.value)}
        placeholder={t('searchPlaceholder')}
        className="flex-1 border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C] uppercase placeholder:normal-case"
      />
      <button
        type="submit"
        className="flex items-center gap-2 bg-[#B71C1C] text-white px-5 py-3 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors"
      >
        <Search className="w-4 h-4" />
        {t('trackButton')}
      </button>
    </form>
  )
}
