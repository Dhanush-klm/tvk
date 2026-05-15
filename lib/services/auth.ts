import { createSessionClient } from '@/lib/supabase/server'

export type UserRole = 'mla_admin' | 'officer' | 'volunteer'

export interface AppUser {
  id: string
  email: string
  role: UserRole
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const supabase = await createSessionClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null

  const role = user.user_metadata?.role as UserRole | undefined
  if (!role) return null

  return {
    id: user.id,
    email: user.email ?? '',
    role,
  }
}
