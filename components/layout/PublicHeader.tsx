import Link from 'next/link'
import { TVKLogo } from './TVKLogo'

export function PublicHeader() {
  return (
    <header className="bg-[#B71C1C] text-white px-6 py-4 shadow-md">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <Link href="/">
          <TVKLogo size="md" />
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/track" className="text-white hover:text-[#FFD700] transition-colors">
            Track Complaint
          </Link>
          <Link href="/transparency" className="text-white hover:text-[#FFD700] transition-colors">
            Progress
          </Link>
          <Link
            href="/login"
            prefetch={false}
            className="bg-[#FFD700] text-[#7F1212] px-4 py-1.5 rounded font-semibold hover:bg-yellow-300 transition-colors"
          >
            Staff Login
          </Link>
        </nav>
      </div>
    </header>
  )
}
