import { NextRequest, NextResponse } from 'next/server'
import { parseInboundMessage } from '@/lib/services/whatsapp'
import { handleInboundMessage } from '@/lib/services/whatsapp-bot'

// Meta sends a GET request to verify your webhook URL
export function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  const mode = params.get('hub.mode')
  const token = params.get('hub.verify_token')
  const challenge = params.get('hub.challenge')

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 })
  }

  return new NextResponse('Forbidden', { status: 403 })
}

// Meta POSTs every incoming message here
export async function POST(req: NextRequest) {
  const body = await req.json()
  const message = parseInboundMessage(body)

  // Respond to Meta immediately — they require a fast 200
  // Handle the message async so we don't timeout
  if (message?.type === 'text') {
    handleInboundMessage(message.from, message.text).catch(() => null)
  }

  return NextResponse.json({ status: 'ok' })
}
