import { PortalShell } from '@/components/layout/PortalShell'
import { getCurrentUser } from '@/lib/services/auth'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  return <PortalShell role={user?.role ?? 'mla_admin'}>{children}</PortalShell>
}
