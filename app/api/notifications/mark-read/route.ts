import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/services/auth'
import { apiError } from '@/lib/api/route-helpers'
import { markAllRead } from '@/lib/services/notifications'

export async function POST() {
  const user = await getCurrentUser()
  if (!user) return apiError('UNAUTHORIZED', 'Not signed in', 401)

  try {
    await markAllRead(user.id, user.role)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError('UPDATE_FAILED', (err as Error).message, 500)
  }
}
