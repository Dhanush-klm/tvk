const API_URL = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`

export async function sendWhatsAppMessage(to: string, text: string): Promise<void> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: text },
    }),
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(`WhatsApp API error: ${JSON.stringify(err)}`)
  }
}

export interface InboundMessage {
  from: string
  text: string | null
  type: string
  messageId: string
}

export function parseInboundMessage(body: unknown): InboundMessage | null {
  try {
    const msg = (body as any).entry?.[0]?.changes?.[0]?.value?.messages?.[0]
    if (!msg) return null
    return {
      from: msg.from,
      text: msg.text?.body ?? null,
      type: msg.type,
      messageId: msg.id,
    }
  } catch {
    return null
  }
}
