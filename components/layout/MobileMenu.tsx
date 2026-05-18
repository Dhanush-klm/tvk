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
        <div className="absolute top-full left-0 right-0 bg-white border-t-2 border-[#FFD700] shadow-xl z-50">
          <nav className="flex flex-col px-4 py-3 gap-1">
            <Link
              href="/track"
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-gray-800 hover:text-[#B71C1C] border-b border-gray-100 transition-colors"
            >
              {t('trackComplaint')}
            </Link>
            <Link
              href="/announcements"
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-gray-800 hover:text-[#B71C1C] border-b border-gray-100 transition-colors"
            >
              {t('announcements')}
            </Link>
            <Link
              href="/transparency"
              onClick={() => setOpen(false)}
              className="py-3 text-sm font-medium text-gray-800 hover:text-[#B71C1C] border-b border-gray-100 transition-colors"
            >
              {t('progress')}
            </Link>
            <div className="py-3 border-b border-gray-100">
              <LocaleSwitcher variant="dark" />
            </div>
            <Link
              href="/login"
              prefetch={false}
              onClick={() => setOpen(false)}
              className="mt-2 mb-1 text-center bg-[#B71C1C] text-white px-4 py-2.5 rounded font-semibold hover:bg-[#7F1212] transition-colors text-sm"
            >
              {t('staffLogin')}
            </Link>
          </nav>
        </div>
      )}
    </>
  )
}
