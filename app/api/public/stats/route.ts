import { NextResponse } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { getPublicStats } from '@/lib/services/complaints'

export async function GET() {
  try {
    const stats = await getPublicStats()
    return NextResponse.json(stats)
  } catch (err) {
    return apiError('STATS_FAILED', err instanceof Error ? err.message : 'Failed to load stats', 500)
  }
}
