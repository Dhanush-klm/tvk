'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { setLocale } from '@/app/actions/locale'

interface Props {
  variant?: 'light' | 'dark'
}

export function LocaleSwitcher({ variant = 'light' }: Props) {
  const locale = useLocale()
  const t = useTranslations('localeSwitcher')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function toggle() {
    const next = locale === 'en' ? 'ta' : 'en'
    startTransition(async () => {
      await setLocale(next)
      router.refresh()
    })
  }

  const base = 'text-xs font-semibold px-2.5 py-1 rounded transition-colors disabled:opacity-50'
  const styles =
    variant === 'light'
      ? `${base} border border-white/40 text-white hover:bg-white/15`
      : `${base} border border-gray-300 text-gray-600 hover:bg-gray-100`

  return (
    <button onClick={toggle} disabled={isPending} className={styles}>
      {t('label')}
    </button>
  )
}
