import { NextRequest, NextResponse } from 'next/server'
import { parseInboundMessage } from '@/lib/services/whatsapp'
import { handleInboundMessage } from '@/lib/services/wa-intake'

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

export async function POST(req: NextRequest) {
  const body = await req.json()
  console.log('[WA webhook] raw body:', JSON.stringify(body))

  const message = parseInboundMessage(body)
  console.log('[WA webhook] parsed:', JSON.stringify(message))

  if (!message) {
    console.log('[WA webhook] no message (status update or ping), ignoring')
    return NextResponse.json({ status: 'ok' })
  }

  // Handle text and audio messages
  const supported = ['text', 'audio', 'image', 'location']
  if (!supported.includes(message.type)) {
    console.log('[WA webhook] unsupported type:', message.type)
    return NextResponse.json({ status: 'ok' })
  }

  console.log('[WA webhook] handling from:', message.from, 'type:', message.type)
  try {
    await handleInboundMessage(message.from, message.text, message.type, message.mediaId, message.location)
  } catch (err) {
    console.error('[WA webhook] error:', err)
  }

  return NextResponse.json({ status: 'ok' })
}
