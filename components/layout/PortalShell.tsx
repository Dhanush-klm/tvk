'use client'

import { useState, useEffect, useTransition, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import {
  LayoutDashboard, FileText, Users, UserCheck,
  Megaphone, BarChart2, AlertTriangle, ClipboardList, HandHeart, Home, Menu, X, LogOut, Mic, Bell, ShieldCheck,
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
  { labelKey: 'verifyWork',   href: '/portal/verify-work',  icon: ShieldCheck,     roles: ['volunteer'] },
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

const TICKET_LINK: Record<Role, (ticketId: string) => string> = {
  mla_admin: (id) => `/portal/complaints/${id}`,
  officer:   (id) => `/portal/my-tickets/${id}`,
  volunteer: (id) => id ? `/portal/verify-work` : '/portal/submit-behalf',
}

const TICKET_RE = /TVK-[A-Z]+-\d+-\d+/

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60)   return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function NotificationBell({ role }: { role: Role }) {
  const router = useRouter()
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<import('@/lib/api/types').Notification[]>([])
  const [loading, setLoading] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  async function refreshCount() {
    try {
      const res = await notificationsApi.getUnreadCount()
      setCount(res.count)
    } catch { /* silently ignore */ }
  }

  useEffect(() => {
    refreshCount()
    const id = setInterval(refreshCount, 60_000)
    return () => clearInterval(id)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  async function handleBellClick() {
    if (open) { setOpen(false); return }
    setOpen(true)
    setLoading(true)
    try {
      const list = await notificationsApi.getList()
      setItems(list)
    } catch { /* silently ignore */ }
    finally { setLoading(false) }
  }

  async function handleItemClick(item: import('@/lib/api/types').Notification) {
    setOpen(false)
    if (!item.read) {
      try {
        await notificationsApi.markOneRead(item.id)
        setCount((c) => Math.max(0, c - 1))
      } catch { /* silently ignore */ }
    }
    const match = item.message.match(TICKET_RE)
    router.push(match ? TICKET_LINK[role](match[0]) : TICKET_LINK[role](''))
  }

  async function handleMarkAll() {
    setOpen(false)
    try {
      await notificationsApi.markAllRead()
      setCount(0)
      setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch { /* silently ignore */ }
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        onClick={handleBellClick}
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

      {open && (
        <div className="fixed left-2 right-2 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="text-sm font-semibold text-gray-800">Notifications</span>
            {count > 0 && (
              <button onClick={handleMarkAll} className="text-xs text-[#B71C1C] hover:underline font-medium">
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {loading && (
              <div className="px-4 py-6 text-center text-xs text-gray-400">Loading…</div>
            )}
            {!loading && items.length === 0 && (
              <div className="px-4 py-6 text-center text-xs text-gray-400">No notifications yet</div>
            )}
            {!loading && items.map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${!item.read ? 'bg-red-50/40' : ''}`}
              >
                <div className="flex items-start gap-2">
                  {!item.read && <span className="mt-1.5 w-2 h-2 rounded-full bg-[#B71C1C] shrink-0" />}
                  {item.read  && <span className="mt-1.5 w-2 h-2 rounded-full bg-transparent shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 leading-relaxed">{item.message}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{timeAgo(item.created_at)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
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
