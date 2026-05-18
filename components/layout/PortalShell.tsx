'use client'

import { useState, useEffect, useTransition } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import {
  LayoutDashboard, FileText, Users, UserCheck,
  Megaphone, BarChart2, AlertTriangle, ClipboardList, HandHeart, Home, Menu, X, LogOut, Mic, Bell,
} from 'lucide-react'
import { TVKLogo } from './TVKLogo'
import { LocaleSwitcher } from '@/components/shared/LocaleSwitcher'
import { createClient } from '@/lib/supabase/client'
import { notificationsApi } from '@/lib/api/notifications'

type Role = 'mla_admin' | 'officer' | 'volunteer'

const NAV: { labelKey: string; href: string; icon: React.ElementType; roles: Role[] }[] = [
  { labelKey: 'dashboard',    href: '/portal/dashboard',    icon: LayoutDashboard, roles: ['mla_admin'] },
  { labelKey: 'complaints',   href: '/portal/complaints',   icon: FileText,        roles: ['mla_admin'] },
  { labelKey: 'escalations',  href: '/portal/escalations',  icon: AlertTriangle,   roles: ['mla_admin'] },
  { labelKey: 'officers',     href: '/portal/officers',     icon: Users,           roles: ['mla_admin'] },
  { labelKey: 'volunteers',   href: '/portal/volunteers',   icon: UserCheck,       roles: ['mla_admin'] },
  { labelKey: 'voiceQueue',    href: '/portal/voice-complaints', icon: Mic,         roles: ['mla_admin'] },
  { labelKey: 'broadcasts',   href: '/portal/broadcasts',   icon: Megaphone,       roles: ['mla_admin'] },
  { labelKey: 'analytics',    href: '/portal/analytics',    icon: BarChart2,       roles: ['mla_admin'] },
  { labelKey: 'myTickets',    href: '/portal/my-tickets',   icon: ClipboardList,   roles: ['officer'] },
  { labelKey: 'submitBehalf', href: '/portal/submit-behalf',icon: HandHeart,       roles: ['volunteer'] },
]

function SidebarContent({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname()
  const t = useTranslations('portal')
  const visibleNav = NAV.filter((item) => item.roles.includes(role))

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#7F1212]">
        <Link href={role === 'officer' ? '/portal/my-tickets' : role === 'volunteer' ? '/portal/submit-behalf' : '/portal/dashboard'} onClick={onNavigate}>
          <TVKLogo size="md" />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleNav.map(({ labelKey, href, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#FFD700] text-[#7F1212]'
                  : 'text-white hover:bg-[#7F1212]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {t(`nav.${labelKey}`)}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-[#7F1212] space-y-1">
        <Link
          href="/"
          prefetch={false}
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-200 hover:bg-[#7F1212] hover:text-white transition-colors"
        >
          <Home className="w-4 h-4 shrink-0" />
          {t('publicHome')}
        </Link>
        <p className="text-xs text-red-300 px-3 pb-1">TVK Makkal Sevai</p>
      </div>
    </div>
  )
}

const NOTIFICATION_REDIRECT: Record<Role, string> = {
  mla_admin: '/portal/escalations',
  officer:   '/portal/my-tickets',
  volunteer: '/portal/submit-behalf',
}

function NotificationBell({ role }: { role: Role }) {
  const router = useRouter()
  const [count, setCount] = useState(0)
  const [showEmpty, setShowEmpty] = useState(false)

  async function refresh() {
    try {
      const res = await notificationsApi.getUnreadCount()
      setCount(res.count)
    } catch {
      // silently ignore
    }
  }

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, 60_000)
    return () => clearInterval(id)
  }, [])

  async function handleClick() {
    if (count === 0) {
      setShowEmpty(true)
      setTimeout(() => setShowEmpty(false), 2000)
      return
    }
    try {
      await notificationsApi.markAllRead()
      setCount(0)
    } catch {
      // silently ignore
    }
    router.push(NOTIFICATION_REDIRECT[role])
  }

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        aria-label="Notifications"
        className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-[#B71C1C] transition-colors"
      >
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#B71C1C] text-white text-[10px] font-bold leading-none">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {showEmpty && (
        <div className="absolute right-0 top-full mt-2 w-44 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 shadow-lg z-50 whitespace-nowrap">
          No new notifications
          <div className="absolute -top-1 right-3 w-2 h-2 bg-gray-800 rotate-45" />
        </div>
      )}
    </div>
  )
}

function LogoutButton() {
  const router = useRouter()
  const t = useTranslations('portal')
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/login')
      router.refresh()
    })
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#B71C1C] px-2.5 py-1.5 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
    >
      <LogOut className="w-4 h-4" />
      <span className="hidden sm:inline">{isPending ? t('signingOut') : t('signOut')}</span>
    </button>
  )
}

export function PortalShell({ children, role }: { children: React.ReactNode; role: Role }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const t = useTranslations('portal')

  // Close drawer on route change
  const pathname = usePathname()
  useEffect(() => { setDrawerOpen(false) }, [pathname])

  // Prevent body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col bg-[#B71C1C] shrink-0">
        <SidebarContent role={role} />
      </aside>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#B71C1C] flex flex-col transform transition-transform duration-300 lg:hidden ${
        drawerOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <button
          onClick={() => setDrawerOpen(false)}
          className="absolute top-4 right-4 p-1.5 text-white hover:bg-[#7F1212] rounded-md"
        >
          <X className="w-5 h-5" />
        </button>
        <SidebarContent role={role} onNavigate={() => setDrawerOpen(false)} />
      </aside>

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm font-semibold text-gray-700 hidden sm:block">
              {t('title')}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher variant="dark" />
            <NotificationBell role={role} />
            <Link
              href="/"
              prefetch={false}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#B71C1C] px-2.5 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">{t('publicSite')}</span>
            </Link>
            <LogoutButton />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>

      </div>
    </div>
  )
}
