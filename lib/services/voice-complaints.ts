import { createServerClient } from '@/lib/supabase/server'
import type { VoiceComplaint, SubmitVoiceComplaintRequest } from '@/lib/api/types'

export async function submitVoiceComplaint(
  input: SubmitVoiceComplaintRequest
): Promise<{ id: string }> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('voice_complaints')
    .insert({
      submitter_name: input.submitter_name ?? null,
      submitter_phone: input.submitter_phone ?? null,
      door_no: input.door_no ?? null,
      ward: input.ward ?? null,
      transcript: input.transcript,
      language: input.language,
      status: 'pending',
    })
    .select('id')
    .single()

  if (error) throw error
  return { id: data.id as string }
}

export async function listVoiceComplaints(): Promise<VoiceComplaint[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('voice_complaints')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as VoiceComplaint[]
}

export async function markVoiceComplaintConverted(
  id: string,
  ticket_id: string
): Promise<void> {
  const supabase = createServerClient()
  const { error } = await supabase
    .from('voice_complaints')
    .update({ status: 'converted', converted_ticket_id: ticket_id })
    .eq('id', id)

  if (error) throw error
}
