import { NextRequest, NextResponse } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { submitComplaint } from '@/lib/services/complaints'
import type { SubmitComplaintRequest } from '@/lib/api/types'

export async function POST(req: NextRequest) {
  let body: SubmitComplaintRequest

  try {
    body = await req.json()
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON')
  }

  const required: (keyof SubmitComplaintRequest)[] = [
    'submitter_name',
    'submitter_phone',
    'ward',
    'department',
    'category',
    'title',
    'description',
  ]

  for (const field of required) {
    if (!body[field]) {
      return apiError('MISSING_FIELD', `${field} is required`)
    }
  }

  try {
    const result = await submitComplaint(body)
    return NextResponse.json(result, { status: 201 })
  } catch {
    return apiError('SUBMIT_FAILED', 'Failed to submit complaint', 500)
  }
}
