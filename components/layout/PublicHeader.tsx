import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { TVKLogo } from './TVKLogo'
import { MobileMenu } from './MobileMenu'
import { LocaleSwitcher } from '@/components/shared/LocaleSwitcher'

export async function PublicHeader() {
  const t = await getTranslations('nav')

  return (
    <header className="bg-[#B71C1C] text-white shadow-md relative">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <TVKLogo size="md" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-4 text-sm font-medium">
          <Link href="/track" className="text-white hover:text-[#FFD700] transition-colors">
            {t('trackComplaint')}
          </Link>
          <Link href="/announcements" className="text-white hover:text-[#FFD700] transition-colors">
            {t('announcements')}
          </Link>
          <Link href="/transparency" className="text-white hover:text-[#FFD700] transition-colors">
            {t('progress')}
          </Link>
          <LocaleSwitcher variant="light" />
          <Link
            href="/login"
            prefetch={false}
            className="bg-[#FFD700] text-[#7F1212] px-4 py-1.5 rounded font-semibold hover:bg-yellow-300 transition-colors"
          >
            {t('staffLogin')}
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <div className="sm:hidden">
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
