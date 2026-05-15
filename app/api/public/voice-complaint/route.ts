import { NextRequest } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { submitVoiceComplaint } from '@/lib/services/voice-complaints'
import type { SubmitVoiceComplaintRequest } from '@/lib/api/types'

export async function POST(req: NextRequest) {
  let body: SubmitVoiceComplaintRequest
  try {
    body = await req.json()
  } catch {
    return apiError('invalid_json', 'Invalid request body', 400)
  }

  if (!body.transcript?.trim()) {
    return apiError('missing_transcript', 'Transcript is required', 400)
  }

  if (!['ta', 'en'].includes(body.language)) {
    return apiError('invalid_language', 'Language must be ta or en', 400)
  }

  try {
    const result = await submitVoiceComplaint(body)
    return Response.json(result, { status: 201 })
  } catch {
    return apiError('server_error', 'Failed to save voice complaint', 500)
  }
}
