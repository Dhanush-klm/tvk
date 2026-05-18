import { createServerClient } from '@/lib/supabase/server'

export async function getRecentNotifications(
  userId: string,
  role: string,
  limit = 8,
): Promise<{ id: string; message: string; read: boolean; created_at: string }[]> {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('notifications')
    .select('id, message, read, created_at')
    .eq('recipient_role', role)
    .or(`recipient_id.is.null,recipient_id.eq.${userId}`)
    .order('created_at', { ascending: false })
    .limit(limit)
  return data ?? []
}

export async function markOneRead(notificationId: string): Promise<void> {
  const supabase = createServerClient()
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId)
}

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
