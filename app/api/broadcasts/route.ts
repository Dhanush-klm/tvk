import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/services/auth'
import { apiError } from '@/lib/api/route-helpers'
import { listBroadcasts, createBroadcast } from '@/lib/services/broadcasts'
import type { CreateBroadcastInput } from '@/lib/api/types'

export async function GET() {
  try {
    const broadcasts = await listBroadcasts()
    return NextResponse.json(broadcasts)
  } catch (err) {
    return apiError('FETCH_FAILED', (err as Error).message, 500)
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return apiError('UNAUTHORIZED', 'Not signed in', 401)

  let body: CreateBroadcastInput
  try {
    body = await req.json()
  } catch {
    return apiError('BAD_REQUEST', 'Invalid JSON', 400)
  }

  if (!body.title?.trim())    return apiError('VALIDATION_ERROR', 'Title is required', 400)
  if (!body.body?.trim())     return apiError('VALIDATION_ERROR', 'Message body is required', 400)
  if (!body.category?.trim()) return apiError('VALIDATION_ERROR', 'Category is required', 400)

  try {
    const broadcast = await createBroadcast(body, user.id)
    return NextResponse.json(broadcast, { status: 201 })
  } catch (err) {
    return apiError('CREATE_FAILED', (err as Error).message, 500)
  }
}
