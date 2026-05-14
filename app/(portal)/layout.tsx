import { currentUser } from '@clerk/nextjs/server'
import { PortalShell } from '@/components/layout/PortalShell'
import { resolveOfficerForUser } from '@/lib/services/officers'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()

  if (user) {
    const email = user.emailAddresses[0]?.emailAddress ?? ''
    // Auto-links clerk_user_id to officers table on first portal visit — no webhook needed
    await resolveOfficerForUser(user.id, email)
  }

  return <PortalShell>{children}</PortalShell>
}
