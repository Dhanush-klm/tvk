import { apiError } from '@/lib/api/route-helpers'
import { listVoiceComplaints } from '@/lib/services/voice-complaints'
import { getCurrentUser } from '@/lib/services/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'mla_admin') {
    return apiError('forbidden', 'Access denied', 403)
  }

  try {
    const items = await listVoiceComplaints()
    return Response.json({ items, total: items.length })
  } catch {
    return apiError('server_error', 'Failed to fetch voice complaints', 500)
  }
}
