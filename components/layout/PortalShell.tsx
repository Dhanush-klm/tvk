'use client'

import { useState, useEffect, useTransition } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, FileText, Users, UserCheck,
  Megaphone, BarChart2, AlertTriangle, ClipboardList, HandHeart, Home, Menu, X, LogOut,
} from 'lucide-react'
import { TVKLogo } from './TVKLogo'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { label: 'Dashboard',   href: '/portal/dashboard',   icon: LayoutDashboard },
  { label: 'Complaints',  href: '/portal/complaints',  icon: FileText },
  { label: 'Escalations', href: '/portal/escalations', icon: AlertTriangle },
  { label: 'Officers',    href: '/portal/officers',    icon: Users },
  { label: 'Volunteers',  href: '/portal/volunteers',  icon: UserCheck },
  { label: 'Broadcasts',  href: '/portal/broadcasts',  icon: Megaphone },
  { label: 'My Tickets',    href: '/portal/my-tickets',    icon: ClipboardList },
  { label: 'Submit Behalf', href: '/portal/submit-behalf', icon: HandHeart },
  { label: 'Analytics',     href: '/portal/analytics',     icon: BarChart2 },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#7F1212]">
        <Link href="/portal/dashboard" onClick={onNavigate}>
          <TVKLogo size="md" />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ label, href, icon: Icon }) => {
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
              {label}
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
          Public Home
        </Link>
        <p className="text-xs text-red-300 px-3 pb-1">TVK Makkal Sevai</p>
      </div>
    </div>
  )
}

function LogoutButton() {
  const router = useRouter()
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
      <span className="hidden sm:inline">{isPending ? 'Signing out…' : 'Sign Out'}</span>
    </button>
  )
}

export function PortalShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)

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
        <SidebarContent />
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
        <SidebarContent onNavigate={() => setDrawerOpen(false)} />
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
              TVK Makkal Sevai — Staff Portal
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              prefetch={false}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#B71C1C] px-2.5 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Public Site</span>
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
