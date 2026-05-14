import { NextRequest, NextResponse } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { saveComplaintMedia } from '@/lib/services/uploads'
import type { MediaType } from '@/lib/api/types'

export async function POST(req: NextRequest) {
  let body: { complaint_id: string; storage_path: string; media_type: MediaType; uploaded_by_role?: string }

  try {
    body = await req.json()
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON')
  }

  if (!body.complaint_id || !body.storage_path || !body.media_type) {
    return apiError('MISSING_FIELD', 'complaint_id, storage_path, media_type are required')
  }

  try {
    await saveComplaintMedia({ ...body, uploaded_by_role: body.uploaded_by_role })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError('CONFIRM_FAILED', err instanceof Error ? err.message : 'Failed to save media record', 500)
  }
}
