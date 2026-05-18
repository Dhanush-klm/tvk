import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/services/auth'
import { apiError } from '@/lib/api/route-helpers'
import { reopenComplaint } from '@/lib/services/complaints'

interface Props {
  params: Promise<{ id: string }>
}

export async function POST(req: NextRequest, { params }: Props) {
  const user = await getCurrentUser()
  if (!user) return apiError('UNAUTHORIZED', 'Not signed in', 401)
  if (user.role !== 'mla_admin') return apiError('FORBIDDEN', 'Not allowed', 403)

  const { id } = await params
  const body = await req.json().catch(() => ({}))

  try {
    await reopenComplaint(id, body.note ?? null)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError('UPDATE_FAILED', (err as Error).message, 500)
  }
}
