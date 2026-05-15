import { NextRequest } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { markVoiceComplaintConverted } from '@/lib/services/voice-complaints'
import { getCurrentUser } from '@/lib/services/auth'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'mla_admin') {
    return apiError('forbidden', 'Access denied', 403)
  }

  const { id } = await params
  let body: { ticket_id: string }
  try {
    body = await req.json()
  } catch {
    return apiError('invalid_json', 'Invalid request body', 400)
  }

  if (!body.ticket_id) {
    return apiError('missing_ticket_id', 'ticket_id is required', 400)
  }

  try {
    await markVoiceComplaintConverted(id, body.ticket_id)
    return Response.json({ ok: true })
  } catch {
    return apiError('server_error', 'Failed to update voice complaint', 500)
  }
}
