import { NextRequest, NextResponse } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { createSignedUploadUrl } from '@/lib/services/uploads'
import type { SignedUploadUrlRequest } from '@/lib/api/types'

export async function POST(req: NextRequest) {
  let body: SignedUploadUrlRequest

  try {
    body = await req.json()
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON')
  }

  if (!body.complaint_id || !body.file_name || !body.media_type || !body.content_type) {
    return apiError('MISSING_FIELD', 'complaint_id, file_name, media_type, content_type are required')
  }

  try {
    const result = await createSignedUploadUrl(body)
    return NextResponse.json(result)
  } catch (err) {
    return apiError('UPLOAD_FAILED', err instanceof Error ? err.message : 'Failed to create upload URL', 500)
  }
}
