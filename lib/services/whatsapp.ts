const GRAPH_URL = `https://graph.facebook.com/v21.0`
const PHONE_ID = () => process.env.WHATSAPP_PHONE_NUMBER_ID!
const TOKEN = () => process.env.WHATSAPP_TOKEN!

// ─── Outbound ────────────────────────────────────────────────────────────────

export async function sendWhatsAppMessage(to: string, text: string): Promise<void> {
  const res = await fetch(`${GRAPH_URL}/${PHONE_ID()}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN()}`,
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
    throw new Error(`WhatsApp send failed: ${JSON.stringify(err)}`)
  }
}

// ─── Media ───────────────────────────────────────────────────────────────────

export async function downloadMedia(mediaId: string): Promise<{ buffer: Buffer; mimeType: string }> {
  // Step 1: resolve media ID → download URL
  const metaRes = await fetch(`${GRAPH_URL}/${mediaId}`, {
    headers: { Authorization: `Bearer ${TOKEN()}` },
  })
  if (!metaRes.ok) throw new Error(`Failed to resolve media ID: ${mediaId}`)
  const { url, mime_type } = await metaRes.json()

  // Step 2: download the actual file (URL expires quickly)
  // Meta CDN may redirect — follow without Authorization header on redirect
  const fileRes = await fetch(url, { redirect: 'follow' })
  if (!fileRes.ok) throw new Error(`Failed to download media: ${fileRes.status} from ${url}`)

  const buffer = Buffer.from(await fileRes.arrayBuffer())
  return { buffer, mimeType: mime_type ?? 'audio/ogg' }
}

// ─── Inbound parsing ─────────────────────────────────────────────────────────

export interface InboundMessage {
  from: string
  text: string | null
  type: string
  messageId: string
  mediaId: string | null                                    // audio, image, video
  location: { latitude: number; longitude: number } | null // WhatsApp location pin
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
      mediaId: msg.audio?.id ?? msg.image?.id ?? msg.video?.id ?? null,
      location: msg.location
        ? { latitude: msg.location.latitude, longitude: msg.location.longitude }
        : null,
    }
  } catch {
    return null
  }
}
