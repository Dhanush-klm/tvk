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
  console.log('[WA webhook] raw body:', JSON.stringify(body))

  const message = parseInboundMessage(body)
  console.log('[WA webhook] parsed message:', JSON.stringify(message))

  if (!message) {
    console.log('[WA webhook] no message parsed — could be a status update, ignoring')
    return NextResponse.json({ status: 'ok' })
  }

  if (message.type !== 'text') {
    console.log('[WA webhook] non-text message type:', message.type, '— ignoring')
    return NextResponse.json({ status: 'ok' })
  }

  console.log('[WA webhook] handling message from:', message.from, 'text:', message.text)
  try {
    await handleInboundMessage(message.from, message.text)
  } catch (err) {
    console.error('[WA webhook] handleInboundMessage error:', err)
  }

  return NextResponse.json({ status: 'ok' })
}
