import { createServerClient } from '@/lib/supabase/server'
import type { Broadcast, CreateBroadcastInput } from '@/lib/api/types'

export async function listBroadcasts(): Promise<Broadcast[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('broadcasts')
    .select('*')
    .order('sent_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createBroadcast(
  input: CreateBroadcastInput,
  sentBy: string,
): Promise<Broadcast> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('broadcasts')
    .insert({
      title:    input.title,
      body:     input.body,
      category: input.category,
      sent_by:  sentBy,
      channel:  'push',
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data
}
