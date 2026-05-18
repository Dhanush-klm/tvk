import { createServerClient } from '@/lib/supabase/server'
import type {
  SubmitComplaintRequest,
  SubmitComplaintResponse,
  TrackComplaintResponse,
  PublicStatsResponse,
  ComplaintsListFilters,
  ComplaintsListResponse,
  Complaint,
  ComplaintStatus,
} from '@/lib/api/types'
import { generateTicketId, derivePriority } from './ticketing'
import { computeSlaDeadline } from '@/lib/sla-config'
import { createNotification } from './notifications'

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
      status: 'received',
      language: data.language,
      submitter_name: data.submitter_name,
      submitter_phone: data.submitter_phone,
      door_no: data.door_no ?? null,
      location_text: data.location_text ?? null,
      gps_lat: data.gps_lat ?? null,
      gps_lng: data.gps_lng ?? null,
      sla_deadline: sla_deadline.toISOString(),
      submitted_by_volunteer: !!data.submitted_by_volunteer_id,
      submitted_by_volunteer_id: data.submitted_by_volunteer_id ?? null,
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
      resolved_at, door_no, location_text, gps_lat, gps_lng
    `)
    .eq('ticket_id', ticketId)
    .single()

  if (error || !complaint) return null

  const { data: history } = await supabase
    .from('status_history')
    .select('to_status, note, changed_at, changed_by_role')
    .eq('complaint_id', ticketId)
    .order('changed_at', { ascending: true })

  const { data: media } = await supabase
    .from('complaint_media')
    .select('type, storage_path, uploaded_at')
    .eq('complaint_id', ticketId)

  return {
    ...complaint,
    status_history: (history ?? []).map((h) => ({
      status: h.to_status as import('@/lib/api/types').ComplaintStatus,
      note: h.note,
      changed_at: h.changed_at,
      changed_by_role: h.changed_by_role,
    })),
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

export async function getComplaintByTicketId(ticketId: string): Promise<Complaint | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('complaints')
    .select('*, officers(name, department)')
    .eq('ticket_id', ticketId)
    .single()
  if (error || !data) return null

  const { officers: officerRow, ...rest } = data as typeof data & {
    officers: { name: string; department: string } | null
  }
  return {
    ...rest,
    assigned_officer_name: officerRow?.name ?? null,
    assigned_officer_dept: officerRow?.department ?? null,
  } as Complaint
}

export async function assignOfficerToComplaint(
  ticketId: string,
  officerId: string,
): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('status')
    .eq('ticket_id', ticketId)
    .single()

  const { error } = await supabase
    .from('complaints')
    .update({ assigned_officer_id: officerId, status: 'assigned' })
    .eq('ticket_id', ticketId)

  if (error) throw new Error(error.message)

  const isReassign = complaint?.status === 'assigned'
  await supabase.from('status_history').insert({
    complaint_id: ticketId,
    from_status: complaint?.status ?? null,
    to_status: 'assigned',
    changed_by_role: 'mla_admin',
    note: isReassign ? 'Officer reassigned' : null,
  })

  const { data: officer } = await supabase
    .from('officers')
    .select('user_id')
    .eq('id', officerId)
    .single()

  if (officer?.user_id) {
    const msg = isReassign
      ? `Ticket ${ticketId} has been reassigned to you.`
      : `You have been assigned ticket ${ticketId}.`
    await createNotification('officer', msg, officer.user_id)
  }
}

export async function updateComplaintStatus(
  ticketId: string,
  newStatus: ComplaintStatus,
  note: string | null,
): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('status')
    .eq('ticket_id', ticketId)
    .single()

  const updates: Record<string, unknown> = { status: newStatus }
  if (newStatus === 'resolved') updates.resolved_at = new Date().toISOString()
  if (newStatus === 'escalated') updates.escalated_at = new Date().toISOString()

  const { error } = await supabase
    .from('complaints')
    .update(updates)
    .eq('ticket_id', ticketId)

  if (error) throw new Error(error.message)

  await supabase.from('status_history').insert({
    complaint_id: ticketId,
    from_status: complaint?.status ?? null,
    to_status: newStatus,
    changed_by_role: 'mla_admin',
    note: note || null,
  })

  if (newStatus === 'escalated' || newStatus === 'urgent') {
    await createNotification('mla_admin', `Ticket ${ticketId} marked as ${newStatus}.`)
  }
}

export async function getResolvedTicketsForVolunteer(ward: string): Promise<Complaint[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('complaints')
    .select('*, officers(name, department)')
    .eq('ward', ward)
    .eq('status', 'resolved')
    .eq('volunteer_verified', false)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)

  return (data ?? []).map((row) => {
    const { officers: officerRow, ...rest } = row as typeof row & {
      officers: { name: string; department: string } | null
    }
    return {
      ...rest,
      assigned_officer_name: officerRow?.name ?? null,
      assigned_officer_dept: officerRow?.department ?? null,
    } as Complaint
  })
}

export async function verifyComplaint(
  ticketId: string,
  confirmed: boolean,
): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('status, assigned_officer_id')
    .eq('ticket_id', ticketId)
    .single()

  if (!complaint) throw new Error('Complaint not found')

  if (confirmed) {
    const { error } = await supabase
      .from('complaints')
      .update({ status: 'closed', volunteer_verified: true })
      .eq('ticket_id', ticketId)
    if (error) throw new Error(error.message)

    await supabase.from('status_history').insert({
      complaint_id: ticketId,
      from_status: 'resolved',
      to_status: 'closed',
      changed_by_role: 'volunteer',
      note: 'Volunteer visited location and confirmed work is complete.',
    })

    await createNotification(
      'mla_admin',
      `Ticket ${ticketId} verified and closed by volunteer.`,
    )
  } else {
    const { error } = await supabase
      .from('complaints')
      .update({ status: 'assigned', volunteer_verified: false })
      .eq('ticket_id', ticketId)
    if (error) throw new Error(error.message)

    await supabase.from('status_history').insert({
      complaint_id: ticketId,
      from_status: 'resolved',
      to_status: 'assigned',
      changed_by_role: 'volunteer',
      note: 'Volunteer visited location — work is NOT complete. Reassigned to officer.',
    })

    if (complaint.assigned_officer_id) {
      const { data: officer } = await supabase
        .from('officers')
        .select('user_id')
        .eq('id', complaint.assigned_officer_id)
        .single()

      if (officer?.user_id) {
        await createNotification(
          'officer',
          `Ticket ${ticketId} — volunteer visited and confirmed the work is NOT complete. Please redo.`,
          officer.user_id,
        )
      }
    }

    await createNotification(
      'mla_admin',
      `Ticket ${ticketId} re-opened by volunteer — work was found incomplete on ground visit.`,
    )
  }
}

export async function closeComplaint(ticketId: string, note: string | null): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('status')
    .eq('ticket_id', ticketId)
    .single()

  if (!complaint) throw new Error('Complaint not found')

  const { error } = await supabase
    .from('complaints')
    .update({ status: 'closed' })
    .eq('ticket_id', ticketId)

  if (error) throw new Error(error.message)

  await supabase.from('status_history').insert({
    complaint_id: ticketId,
    from_status: complaint.status,
    to_status: 'closed',
    changed_by_role: 'mla_admin',
    note: note || 'Verified and closed by MLA office',
  })
}

export async function reopenComplaint(ticketId: string, note: string | null): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('status, assigned_officer_id')
    .eq('ticket_id', ticketId)
    .single()

  if (!complaint) throw new Error('Complaint not found')

  const { error } = await supabase
    .from('complaints')
    .update({ status: 'assigned', resolved_at: null })
    .eq('ticket_id', ticketId)

  if (error) throw new Error(error.message)

  await supabase.from('status_history').insert({
    complaint_id: ticketId,
    from_status: complaint.status,
    to_status: 'assigned',
    changed_by_role: 'mla_admin',
    note: note || 'Re-opened by MLA office — please redo the work',
  })

  if (complaint.assigned_officer_id) {
    const { data: officer } = await supabase
      .from('officers')
      .select('user_id')
      .eq('id', complaint.assigned_officer_id)
      .single()

    if (officer?.user_id) {
      await createNotification(
        'officer',
        `Ticket ${ticketId} has been re-opened. ${note ? note : 'Please review and redo the work.'}`,
        officer.user_id,
      )
    }
  }
}

export async function markComplaintUrgent(ticketId: string): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('priority, assigned_officer_id')
    .eq('ticket_id', ticketId)
    .single()

  if (!complaint) throw new Error('Complaint not found')
  if (complaint.priority === 'urgent') return

  const newDeadline = computeSlaDeadline('urgent')

  const { error } = await supabase
    .from('complaints')
    .update({ priority: 'urgent', sla_deadline: newDeadline.toISOString() })
    .eq('ticket_id', ticketId)

  if (error) throw new Error(error.message)

  if (complaint.assigned_officer_id) {
    const { data: officer } = await supabase
      .from('officers')
      .select('user_id')
      .eq('id', complaint.assigned_officer_id)
      .single()

    if (officer?.user_id) {
      await createNotification(
        'officer',
        `Ticket ${ticketId} has been marked urgent. Please resolve within 24 hours.`,
        officer.user_id,
      )
    }
  }
}

export async function getOfficerComplaints(officerId: string): Promise<Complaint[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('complaints')
    .select('*, officers(name, department)')
    .eq('assigned_officer_id', officerId)
    .not('status', 'in', '("closed")')
    .order('sla_deadline', { ascending: true })
  if (error) throw new Error(error.message)

  return (data ?? []).map((row) => {
    const { officers: officerRow, ...rest } = row as typeof row & {
      officers: { name: string; department: string } | null
    }
    return {
      ...rest,
      assigned_officer_name: officerRow?.name ?? null,
      assigned_officer_dept: officerRow?.department ?? null,
    } as Complaint
  })
}

export async function updateComplaintStatusAsOfficer(
  ticketId: string,
  newStatus: ComplaintStatus,
  note: string | null,
): Promise<void> {
  const supabase = createServerClient()

  const { data: complaint } = await supabase
    .from('complaints')
    .select('status')
    .eq('ticket_id', ticketId)
    .single()

  const updates: Record<string, unknown> = { status: newStatus }
  if (newStatus === 'resolved') updates.resolved_at = new Date().toISOString()

  const { error } = await supabase
    .from('complaints')
    .update(updates)
    .eq('ticket_id', ticketId)

  if (error) throw new Error(error.message)

  await supabase.from('status_history').insert({
    complaint_id: ticketId,
    from_status: complaint?.status ?? null,
    to_status: newStatus,
    changed_by_role: 'officer',
    note: note || null,
  })

  if (newStatus === 'resolved') {
    await createNotification(
      'mla_admin',
      `Ticket ${ticketId} has been marked resolved by the officer. Please review and close.`,
    )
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
    .select('*, officers(name, department)', { count: 'exact' })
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

  const complaints = (data ?? []).map((row) => {
    const { officers: officerRow, ...rest } = row as typeof row & {
      officers: { name: string; department: string } | null
    }
    return {
      ...rest,
      assigned_officer_name: officerRow?.name ?? null,
      assigned_officer_dept: officerRow?.department ?? null,
    } as Complaint
  })

  return {
    complaints,
    total: count ?? 0,
    page,
    page_size: PAGE_SIZE,
  }
}
