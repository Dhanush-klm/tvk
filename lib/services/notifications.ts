import { createServerClient } from '@/lib/supabase/server'

export async function createNotification(
  role: string,
  message: string,
  recipientId?: string,
): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('notifications').insert({
    recipient_role: role,
    recipient_id: recipientId ?? null,
    message,
    read: false,
  })
}

export async function getUnreadCount(userId: string, role: string): Promise<number> {
  const supabase = createServerClient()
  const { count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_role', role)
    .eq('read', false)
    .or(`recipient_id.is.null,recipient_id.eq.${userId}`)
  return count ?? 0
}

export async function markAllRead(userId: string, role: string): Promise<void> {
  const supabase = createServerClient()

  // Role-wide notifications (mla_admin broadcasts)
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('recipient_role', role)
    .eq('read', false)
    .is('recipient_id', null)

  // Individual notifications (officer assignments)
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('recipient_role', role)
    .eq('recipient_id', userId)
    .eq('read', false)
}
