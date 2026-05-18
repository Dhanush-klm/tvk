export type Department =
  | 'health'
  | 'eb'
  | 'pwd'
  | 'metro'
  | 'corporation'

export type Priority = 'urgent' | 'high' | 'medium' | 'low'

export type ComplaintStatus =
  | 'received'
  | 'assigned'
  | 'in_progress'
  | 'escalated'
  | 'urgent'
  | 'resolved'
  | 'closed'

export type MediaType = 'photo' | 'video' | 'voice' | 'before' | 'proof'

// ─── Complaint ───────────────────────────────────────────────

export interface SubmitComplaintRequest {
  submitter_name: string
  submitter_phone: string
  door_no?: string
  ward: string
  department: Department
  category: string
  title: string
  description: string
  location_text?: string
  gps_lat?: number
  gps_lng?: number
  language: 'en' | 'ta'
  submitted_by_volunteer_id?: string
}

export interface SubmitComplaintResponse {
  ticket_id: string
  id: string
  sla_deadline: string
  priority: Priority
}

export interface TrackComplaintResponse {
  ticket_id: string
  title: string
  department: Department
  category: string
  ward: string
  status: ComplaintStatus
  priority: Priority
  created_at: string
  sla_deadline: string
  resolved_at: string | null
  door_no: string | null
  location_text: string | null
  gps_lat: number | null
  gps_lng: number | null
  status_history: StatusHistoryEntry[]
  media: ComplaintMediaItem[]
}

export interface StatusHistoryEntry {
  status: ComplaintStatus
  note: string | null
  changed_at: string
  changed_by_role: string
}

export interface ComplaintMediaItem {
  type: MediaType
  storage_path: string
  uploaded_at: string
}

export interface Complaint {
  id: string
  ticket_id: string
  title: string
  description: string
  department: Department
  category: string
  ward: string
  priority: Priority
  status: ComplaintStatus
  language: 'en' | 'ta'
  submitter_name: string
  submitter_phone: string
  door_no: string | null
  location_text: string | null
  gps_lat: number | null
  gps_lng: number | null
  assigned_officer_id: string | null
  assigned_officer_name: string | null
  assigned_officer_dept: string | null
  submitted_by_volunteer: boolean
  submitted_by_volunteer_id: string | null
  sla_deadline: string
  escalated_at: string | null
  resolved_at: string | null
  created_at: string
}

// ─── Public Stats ─────────────────────────────────────────────

export interface PublicStatsResponse {
  total_complaints: number
  resolved_complaints: number
  avg_resolution_days: number | null
  wards_covered: number
}

// ─── Complaints List ──────────────────────────────────────────

export interface ComplaintsListFilters {
  status?: ComplaintStatus
  department?: Department
  ward?: string
  priority?: Priority
  search?: string
  page?: number
}

export interface ComplaintsListResponse {
  complaints: Complaint[]
  total: number
  page: number
  page_size: number
}

// ─── Dashboard ────────────────────────────────────────────────

export interface DashboardMetrics {
  total: number
  pending: number
  resolved: number
  sla_breached: number
  by_department: { department: Department; count: number }[]
  by_ward: { ward: string; count: number }[]
  recent: RecentComplaint[]
}

export interface RecentComplaint {
  ticket_id: string
  title: string
  department: Department
  ward: string
  status: ComplaintStatus
  priority: Priority
  created_at: string
}

// ─── Upload ───────────────────────────────────────────────────

export interface SignedUploadUrlRequest {
  complaint_id: string
  file_name: string
  media_type: MediaType
  content_type: string
}

export interface SignedUploadUrlResponse {
  upload_url: string
  storage_path: string
}

// ─── Broadcasts ───────────────────────────────────────────────

export interface Broadcast {
  id: string
  title: string
  body: string
  category: string
  sent_by: string
  sent_at: string
  channel: string
}

export interface CreateBroadcastInput {
  title: string
  body: string
  category: string
}

// ─── Voice Complaints ─────────────────────────────────────────

export interface SubmitVoiceComplaintRequest {
  submitter_name?: string
  submitter_phone?: string
  door_no?: string
  ward?: string
  transcript: string
  language: 'ta' | 'en'
}

export interface SubmitVoiceComplaintResponse {
  id: string
}

export interface VoiceComplaint {
  id: string
  submitter_name: string | null
  submitter_phone: string | null
  door_no: string | null
  ward: string | null
  transcript: string
  language: 'ta' | 'en'
  status: 'pending' | 'converted'
  converted_ticket_id: string | null
  created_at: string
}

// ─── Notifications ────────────────────────────────────────────

export interface Notification {
  id: string
  recipient_id: string | null
  recipient_role: string
  message: string
  read: boolean
  created_at: string
}

export interface UnreadCountResponse {
  count: number
}

// ─── Shared ───────────────────────────────────────────────────

export interface ApiErrorBody {
  error: {
    code: string
    message: string
  }
}
