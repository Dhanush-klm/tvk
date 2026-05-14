import { createServerClient } from '@/lib/supabase/server'
import type {
  SubmitComplaintRequest,
  SubmitComplaintResponse,
  TrackComplaintResponse,
  PublicStatsResponse,
  ComplaintsListFilters,
  ComplaintsListResponse,
} from '@/lib/api/types'
import { generateTicketId, derivePriority } from './ticketing'
import { computeSlaDeadline } from '@/lib/sla-config'

export async function submitComplaint(
  data: SubmitComplaintRequest,
): Promise<SubmitComplaintResponse> {
  const supabase = createServerClient()
  const priority = derivePriority(data.department, data.category)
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

export async function getPublicStats(): Promise<PublicStatsResponse> {
  const supabase = createServerClient()

  const { count: total } = await supabase
    .from('complaints')
    .select('*', { count: 'exact', head: true })

  const { count: resolved } = await supabase
    .from('complaints')
    .select('*', { count: 'exact', head: true })
    .in('status', ['resolved', 'closed'])

  const { data: avgRow } = await supabase
    .from('complaints')
    .select('created_at, resolved_at')
    .not('resolved_at', 'is', null)

  let avg_resolution_days: number | null = null
  if (avgRow && avgRow.length > 0) {
    const totalDays = avgRow.reduce((sum, row) => {
      const diff = new Date(row.resolved_at).getTime() - new Date(row.created_at).getTime()
      return sum + diff / (1000 * 60 * 60 * 24)
    }, 0)
    avg_resolution_days = Math.round(totalDays / avgRow.length)
  }

  const { data: wardsRow } = await supabase
    .from('complaints')
    .select('ward')

  const wards_covered = new Set(wardsRow?.map((r) => r.ward) ?? []).size

  return {
    total_complaints: total ?? 0,
    resolved_complaints: resolved ?? 0,
    avg_resolution_days,
    wards_covered,
  }
}

const PAGE_SIZE = 20

export async function listComplaints(
  filters: ComplaintsListFilters = {},
): Promise<ComplaintsListResponse> {
  const supabase = createServerClient()
  const page = filters.page ?? 1
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('complaints')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (filters.status)     query = query.eq('status', filters.status)
  if (filters.department) query = query.eq('department', filters.department)
  if (filters.ward)       query = query.eq('ward', filters.ward)
  if (filters.priority)   query = query.eq('priority', filters.priority)
  if (filters.search) {
    query = query.or(
      `ticket_id.ilike.%${filters.search}%,title.ilike.%${filters.search}%,submitter_name.ilike.%${filters.search}%`,
    )
  }

  const { data, count, error } = await query
  if (error) throw new Error(error.message)

  return {
    complaints: data ?? [],
    total: count ?? 0,
    page,
    page_size: PAGE_SIZE,
  }
}
