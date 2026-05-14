import { NextRequest, NextResponse } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'
import { trackComplaint } from '@/lib/services/complaints'

export async function GET(req: NextRequest) {
  const ticketId = req.nextUrl.searchParams.get('ticket_id')

  if (!ticketId) {
    return apiError('MISSING_TICKET_ID', 'ticket_id query param is required')
  }

  const complaint = await trackComplaint(ticketId)

  if (!complaint) {
    return apiError('NOT_FOUND', 'No complaint found with that ticket ID', 404)
  }

  return NextResponse.json(complaint)
}
