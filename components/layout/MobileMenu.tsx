'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { LocaleSwitcher } from '@/components/shared/LocaleSwitcher'

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const t = useTranslations('nav')

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-md hover:bg-[#7F1212] transition-colors"
        aria-label="Toggle menu"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 bg-[#B71C1C] border-t border-[#7F1212] shadow-lg z-50">
          <nav className="flex flex-col px-4 py-3 gap-1">
            <Link
              href="/track"
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-white hover:text-[#FFD700] border-b border-[#7F1212] transition-colors"
            >
              {t('trackComplaint')}
            </Link>
            <Link
              href="/announcements"
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-white hover:text-[#FFD700] border-b border-[#7F1212] transition-colors"
            >
              {t('announcements')}
            </Link>
            <Link
              href="/transparency"
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-white hover:text-[#FFD700] border-b border-[#7F1212] transition-colors"
            >
              {t('progress')}
            </Link>
            <div className="py-3 border-b border-[#7F1212]">
              <LocaleSwitcher variant="light" />
            </div>
            <Link
              href="/login"
              prefetch={false}
              onClick={() => setOpen(false)}
              className="mt-2 mb-1 text-center bg-[#FFD700] text-[#7F1212] px-4 py-2.5 rounded font-semibold hover:bg-yellow-300 transition-colors text-sm"
            >
              {t('staffLogin')}
            </Link>
          </nav>
        </div>
      )}
    </>
  )
}
