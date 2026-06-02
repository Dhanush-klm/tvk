import { createServerClient } from '@/lib/supabase/server'
import { sendWhatsAppMessage, downloadMedia } from './whatsapp'
import { submitComplaint } from './complaints'
import {
  extractFromMessage,
  classifyComplaint,
  generateBotReply,
  transcribeAudio,
} from './wa-ai'

const APP_URL = 'https://tamilaga-vetri-kalagam.vercel.app'

type BotState = 'idle' | 'collecting_info' | 'confirming' | 'done'

interface WaDraft {
  ward?: string
  description?: string
  name?: string
  language?: 'ta' | 'en'
}

interface Conversation {
  wa_phone: string
  state: BotState
  draft: WaDraft
}

// ─── Session helpers ──────────────────────────────────────────────────────────

async function getConversation(phone: string): Promise<Conversation> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('wa_conversations')
    .select('*')
    .eq('wa_phone', phone)
    .single()
  if (error) console.log('[wa-intake] no existing conversation for', phone)
  return data ?? { wa_phone: phone, state: 'idle', draft: {} }
}

async function saveConversation(conv: Conversation): Promise<void> {
  const supabase = createServerClient()
  const { error } = await supabase
    .from('wa_conversations')
    .upsert({ ...conv, updated_at: new Date().toISOString() })
  if (error) console.error('[wa-intake] saveConversation error:', error.message)
}

async function clearConversation(phone: string): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('wa_conversations').delete().eq('wa_phone', phone)
}

// ─── Main entry point ─────────────────────────────────────────────────────────

export async function handleInboundMessage(
  from: string,
  text: string | null,
  type: string,
  mediaId: string | null,
): Promise<void> {
  console.log('[wa-intake] from:', from, 'type:', type, 'text:', text)

  const conv = await getConversation(from)
  console.log('[wa-intake] state:', conv.state, 'draft:', JSON.stringify(conv.draft))

  // ── Handle voice notes ──────────────────────────────────────────────────────
  let messageText = text
  if (type === 'audio' && mediaId) {
    console.log('[wa-intake] audio message, transcribing mediaId:', mediaId)
    try {
      const { buffer, mimeType } = await downloadMedia(mediaId)
      messageText = await transcribeAudio(buffer, mimeType)
      console.log('[wa-intake] transcription:', messageText)
    } catch (err) {
      console.error('[wa-intake] transcription failed:', err)
      await sendWhatsAppMessage(from, conv.draft.language === 'ta'
        ? 'மன்னிக்கவும், voice note புரியவில்லை. Text-ல் தெரிவிக்கவும்.'
        : 'Sorry, could not understand the voice note. Please type your message.')
      return
    }
  }

  if (!messageText) {
    console.log('[wa-intake] no text content, skipping')
    return
  }

  // ── State machine ────────────────────────────────────────────────────────────

  if (conv.state === 'idle') {
    await handleIdle(from, messageText, conv)
    return
  }

  if (conv.state === 'collecting_info') {
    await handleCollectingInfo(from, messageText, conv)
    return
  }

  if (conv.state === 'confirming') {
    await handleConfirming(from, messageText, conv)
    return
  }
}

// ── State handlers ────────────────────────────────────────────────────────────

async function handleIdle(from: string, text: string, conv: Conversation): Promise<void> {
  const extraction = await extractFromMessage(text)
  console.log('[wa-intake] idle extraction:', JSON.stringify(extraction))

  const lang = extraction.detectedLanguage
  const draft: WaDraft = {
    language: lang,
    ward: extraction.ward ?? undefined,
    description: extraction.description ?? undefined,
    name: extraction.name ?? undefined,
  }

  // If user already gave us both ward and description in first message — skip ahead
  if (draft.ward && draft.description) {
    await saveConversation({ ...conv, state: 'confirming', draft })
    await sendConfirmation(from, draft)
    return
  }

  await saveConversation({ ...conv, state: 'collecting_info', draft })

  const missing = getMissingFields(draft)
  const reply = await generateBotReply({ language: lang, missingFields: missing, draft })

  const greeting = lang === 'ta'
    ? 'நன்றி! TVK Makkal Sevai-க்கு வரவேற்கிறோம் 🙏\n\n'
    : 'Welcome to TVK Makkal Sevai 🙏\n\n'

  await sendWhatsAppMessage(from, greeting + reply)
}

async function handleCollectingInfo(from: string, text: string, conv: Conversation): Promise<void> {
  const extraction = await extractFromMessage(text)
  console.log('[wa-intake] collecting_info extraction:', JSON.stringify(extraction))

  if (!extraction.isValidInput) {
    const reply = await generateBotReply({
      language: conv.draft.language ?? 'en',
      missingFields: getMissingFields(conv.draft),
      draft: conv.draft,
      isInvalid: true,
    })
    await sendWhatsAppMessage(from, reply)
    return
  }

  // Merge newly extracted info into draft
  const draft: WaDraft = {
    ...conv.draft,
    ward: conv.draft.ward ?? extraction.ward ?? undefined,
    description: conv.draft.description ?? extraction.description ?? undefined,
    name: conv.draft.name ?? extraction.name ?? undefined,
    language: conv.draft.language ?? extraction.detectedLanguage,
  }

  const missing = getMissingFields(draft)

  if (missing.length === 0) {
    // All info collected — move to confirming
    await saveConversation({ ...conv, state: 'confirming', draft })
    await sendConfirmation(from, draft)
    return
  }

  // Still missing some info — ask for the remaining
  await saveConversation({ ...conv, draft })
  const reply = await generateBotReply({
    language: draft.language ?? 'en',
    missingFields: missing,
    draft,
  })
  await sendWhatsAppMessage(from, reply)
}

async function handleConfirming(from: string, text: string, conv: Conversation): Promise<void> {
  const lower = text.toLowerCase().trim()
  const lang = conv.draft.language ?? 'en'

  const isYes = ['yes', 'ok', 'okay', 'confirm', 'ஆம்', 'சரி', 'ஓக்கே', '1', 'y', 'ha', 'haan'].some(
    (w) => lower.includes(w),
  )
  const isNo = ['no', 'wrong', 'incorrect', 'cancel', 'இல்லை', 'தவறு', '2', 'n'].some(
    (w) => lower.includes(w),
  )

  if (isNo) {
    await clearConversation(from)
    const reply = lang === 'ta'
      ? 'சரி, மீண்டும் தொடங்குவோம். உங்கள் புகாரை விவரிக்கவும்:'
      : 'Let\'s start over. Please describe your complaint:'
    await saveConversation({ wa_phone: from, state: 'collecting_info', draft: { language: lang } })
    await sendWhatsAppMessage(from, reply)
    return
  }

  if (!isYes) {
    const reply = lang === 'ta'
      ? 'உறுதிப்படுத்த "ஆம்" அல்லது மீண்டும் தொடங்க "இல்லை" என்று அனுப்பவும்.'
      : 'Send "yes" to confirm or "no" to restart.'
    await sendWhatsAppMessage(from, reply)
    return
  }

  // User confirmed — create ticket
  await createTicket(from, conv)
}

// ── Ticket creation ───────────────────────────────────────────────────────────

async function createTicket(from: string, conv: Conversation): Promise<void> {
  const { draft } = conv
  const lang = draft.language ?? 'en'

  try {
    const classification = await classifyComplaint(draft.description!)
    console.log('[wa-intake] classification:', JSON.stringify(classification))

    const result = await submitComplaint({
      submitter_name: draft.name ?? 'WhatsApp User',
      submitter_phone: from,
      ward: draft.ward!,
      department: classification.department,
      category: classification.category,
      title: draft.description!.slice(0, 80),
      description: draft.description!,
      language: lang,
    })

    console.log('[wa-intake] ticket created:', result.ticket_id)
    await clearConversation(from)

    const reply = lang === 'ta'
      ? `✅ உங்கள் புகார் பதிவு செய்யப்பட்டது!\n\nTicket ID: ${result.ticket_id}\nPriority: ${result.priority}\n\nTrack: ${APP_URL}/track\n\nநன்றி! 🙏`
      : `✅ Complaint registered!\n\nTicket ID: ${result.ticket_id}\nPriority: ${result.priority}\n\nTrack: ${APP_URL}/track\n\nThank you! 🙏`

    await sendWhatsAppMessage(from, reply)
  } catch (err) {
    console.error('[wa-intake] createTicket error:', err)
    const reply = lang === 'ta'
      ? 'மன்னிக்கவும், ஒரு பிழை ஏற்பட்டது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'
      : 'Sorry, something went wrong. Please try again in a moment.'
    await sendWhatsAppMessage(from, reply)
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getMissingFields(draft: WaDraft): string[] {
  const missing: string[] = []
  if (!draft.ward) missing.push('ward/area')
  if (!draft.description) missing.push('complaint description')
  return missing
}

async function sendConfirmation(from: string, draft: WaDraft): Promise<void> {
  const lang = draft.language ?? 'en'
  const msg = lang === 'ta'
    ? `உங்கள் விவரங்கள்:\n\nWard: ${draft.ward}\nபுகார்: ${draft.description}\n\nசரியா? "ஆம்" அல்லது "இல்லை" அனுப்பவும்.`
    : `Here's what we have:\n\nWard: ${draft.ward}\nComplaint: ${draft.description}\n\nIs this correct? Reply "yes" to confirm or "no" to change.`
  await sendWhatsAppMessage(from, msg)
}
