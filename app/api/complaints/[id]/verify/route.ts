import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/services/auth'
import { apiError } from '@/lib/api/route-helpers'
import { verifyComplaint } from '@/lib/services/complaints'

interface Props {
  params: Promise<{ id: string }>
}

export async function POST(req: NextRequest, { params }: Props) {
  const user = await getCurrentUser()
  if (!user) return apiError('UNAUTHORIZED', 'Not signed in', 401)
  if (user.role !== 'volunteer') return apiError('FORBIDDEN', 'Not allowed', 403)

  const { id } = await params
  const body = await req.json().catch(() => ({}))

  if (typeof body.confirmed !== 'boolean') {
    return apiError('VALIDATION_ERROR', 'confirmed (boolean) is required', 400)
  }

  try {
    await verifyComplaint(id, body.confirmed)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError('UPDATE_FAILED', (err as Error).message, 500)
  }
}
