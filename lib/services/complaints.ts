import { createServerClient } from '@/lib/supabase/server'
import type {
  SubmitComplaintRequest,
  SubmitComplaintResponse,
  TrackComplaintResponse,
} from '@/lib/api/types'
import { generateTicketId, derivePriority } from './ticketing'
import { computeSlaDeadline } from '@/lib/sla-config'

export async function submitComplaint(
  data: SubmitComplaintRequest,
): Promise<SubmitComplaintResponse> {
  const supabase = createServerClient()
  const priority = derivePriority(data.department)
  const ticket_id = generateTicketId(data.department)
  const sla_deadline = computeSlaDeadline(priority)

  const { data: row, error } = await supabase
    .from('complaints')
    .insert({
      ticket_id,
      title: data.title,
      description: data.description,
      department: data.department,
      category: data.category,
      ward: data.ward,
      priority,
      status: 'submitted',
      language: data.language,
      submitter_name: data.submitter_name,
      submitter_phone: data.submitter_phone,
      location_text: data.location_text ?? null,
      gps_lat: data.gps_lat ?? null,
      gps_lng: data.gps_lng ?? null,
      sla_deadline: sla_deadline.toISOString(),
    })
    .select('id, ticket_id, priority, sla_deadline')
    .single()

  if (error) throw new Error(error.message)

  return {
    id: row.id,
    ticket_id: row.ticket_id,
    priority: row.priority,
    sla_deadline: row.sla_deadline,
  }
}

export async function trackComplaint(
  ticketId: string,
): Promise<TrackComplaintResponse | null> {
  const supabase = createServerClient()

  const { data: complaint, error } = await supabase
    .from('complaints')
    .select(`
      ticket_id, title, department, category, ward,
      status, priority, created_at, sla_deadline,
      resolved_at, location_text, gps_lat, gps_lng
    `)
    .eq('ticket_id', ticketId)
    .single()

  if (error || !complaint) return null

  const { data: history } = await supabase
    .from('status_history')
    .select('status, note, changed_at, changed_by_role')
    .eq('complaint_id', ticketId)
    .order('changed_at', { ascending: true })

  const { data: media } = await supabase
    .from('complaint_media')
    .select('type, storage_path, uploaded_at')
    .eq('complaint_id', ticketId)

  return {
    ...complaint,
    status_history: history ?? [],
    media: media ?? [],
  }
}
