import { PublicHeader } from '@/components/layout/PublicHeader'
import { TVKFooter } from '@/components/layout/TVKFooter'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <TVKFooter />
    </div>
  )
}
