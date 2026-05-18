import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/services/auth'
import { apiError } from '@/lib/api/route-helpers'
import { getUnreadCount } from '@/lib/services/notifications'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return apiError('UNAUTHORIZED', 'Not signed in', 401)

  try {
    const count = await getUnreadCount(user.id, user.role)
    return NextResponse.json({ count })
  } catch (err) {
    return apiError('FETCH_FAILED', (err as Error).message, 500)
  }
}
