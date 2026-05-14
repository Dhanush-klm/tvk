import { NextRequest, NextResponse } from 'next/server'
import { autoEscalateBreached } from '@/lib/services/escalations'

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const count = await autoEscalateBreached()
    return NextResponse.json({ ok: true, escalated: count })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed' },
      { status: 500 },
    )
  }
}
