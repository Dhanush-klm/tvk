import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/services/auth'
import { apiError } from '@/lib/api/route-helpers'
import { markOneRead } from '@/lib/services/notifications'

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return apiError('UNAUTHORIZED', 'Not signed in', 401)

  let body: { id: string }
  try {
    body = await req.json()
  } catch {
    return apiError('BAD_REQUEST', 'Invalid JSON', 400)
  }

  if (!body.id) return apiError('VALIDATION_ERROR', 'id is required', 400)

  try {
    await markOneRead(body.id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError('UPDATE_FAILED', (err as Error).message, 500)
  }
}
