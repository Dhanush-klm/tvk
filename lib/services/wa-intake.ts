import { createServerClient } from '@/lib/supabase/server'
import { sendWhatsAppMessage, downloadMedia } from './whatsapp'
import { submitComplaint } from './complaints'
import { extractField, classifyComplaint, transcribeAudio } from './wa-ai'
import type { DetectedLanguage } from './wa-ai'

const APP_URL = 'https://tamilaga-vetri-kalagam.vercel.app'

// Matches the web form fields exactly
interface WaDraft {
  name?: string
  ward?: string
  description?: string
  door_no?: string
  language?: DetectedLanguage
}

type BotState =
  | 'idle'
  | 'collecting_name'
  | 'collecting_ward'
  | 'collecting_description'
  | 'collecting_door'
  | 'confirming'

interface Conversation {
  wa_phone: string
  state: BotState
  draft: WaDraft
}

// ─── Prompts ──────────────────────────────────────────────────────────────────

const PROMPTS = {
  welcome: {
    en: 'Welcome to TVK Makkal Sevai 🙏\n\nI will help you register your complaint. What is your name?',
    ta: 'TVK மக்கள் சேவைக்கு வரவேற்கிறோம் 🙏\n\nஉங்கள் புகாரை பதிவு செய்கிறோம். உங்கள் பெயர் என்ன?',
  },
  ask_ward: {
    en: (name: string) => `Thank you ${name}! Which ward or area are you from?`,
    ta: (name: string) => `நன்றி ${name}! நீங்கள் எந்த வார்டு அல்லது பகுதியில் இருக்கிறீர்கள்?`,
  },
  ask_description: {
    en: (ward: string) => `Got it — ${ward}. Now please describe your complaint in detail:`,
    ta: (ward: string) => `சரி — ${ward}. இப்போது உங்கள் புகாரை விவரமாக தெரிவிக்கவும்:`,
  },
  ask_door: {
    en: 'What is your door number or address? (Type "skip" to skip)',
    ta: 'உங்கள் வீட்டு நம்பர் அல்லது முகவரி என்ன? (தேவையில்லை என்றால் "skip" என்று அனுப்பவும்)',
  },
  invalid_name: {
    en: 'Please tell me your name so I can register the complaint.',
    ta: 'உங்கள் பெயரை தெரிவிக்கவும்.',
  },
  invalid_ward: {
    en: 'Please tell me your ward number or area name (e.g. Ward 12 or Porur).',
    ta: 'உங்கள் வார்டு எண் அல்லது பகுதி பெயர் தெரிவிக்கவும் (எ.கா: Ward 12 அல்லது பொரூர்).',
  },
  invalid_description: {
    en: 'Please describe your complaint in a few words (e.g. "Road damaged near school", "No garbage collection for 3 days").',
    ta: 'உங்கள் புகாரை சுருக்கமாக விவரிக்கவும் (எ.கா: "பள்ளி அருகே சாலை சேதம்", "3 நாட்களாக குப்பை எடுக்கவில்லை").',
  },
  new_complaint: {
    en: (name: string) => `Sure ${name}! Let's register a new complaint. Which ward or area?`,
    ta: (name: string) => `சரி ${name}! புதிய புகாரை பதிவு செய்வோம். எந்த வார்டு அல்லது பகுதி?`,
  },
  confirm: {
    en: (d: WaDraft) =>
      `Here's your complaint summary:\n\n👤 Name: ${d.name}\n📍 Ward: ${d.ward}${d.door_no && d.door_no !== 'skip' ? `\n🏠 Door: ${d.door_no}` : ''}\n📝 Complaint: ${d.description}\n\nShall I submit this? Reply "yes" to confirm or "no" to change.`,
    ta: (d: WaDraft) =>
      `உங்கள் புகார் விவரங்கள்:\n\n👤 பெயர்: ${d.name}\n📍 வார்டு: ${d.ward}${d.door_no && d.door_no !== 'skip' ? `\n🏠 வீட்டு நம்பர்: ${d.door_no}` : ''}\n📝 புகார்: ${d.description}\n\nசமர்ப்பிக்கலாமா? "ஆம்" அல்லது "இல்லை" என்று அனுப்பவும்.`,
  },
  confirm_invalid: {
    en: 'Please reply "yes" to submit or "no" to make changes.',
    ta: '"ஆம்" என்று அனுப்பினால் சமர்ப்பிக்கப்படும், "இல்லை" என்றால் மாற்றலாம்.',
  },
  success: {
    en: (ticketId: string, priority: string) =>
      `✅ Complaint submitted successfully!\n\nTicket ID: ${ticketId}\nPriority: ${priority}\n\nTrack your complaint:\n${APP_URL}/track\n\nWe will keep you updated. Thank you! 🙏`,
    ta: (ticketId: string, priority: string) =>
      `✅ புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது!\n\nTicket ID: ${ticketId}\nPriority: ${priority}\n\nTrack செய்ய:\n${APP_URL}/track\n\nநன்றி! 🙏`,
  },
  error: {
    en: 'Sorry, something went wrong. Please try again.',
    ta: 'மன்னிக்கவும், பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
  },
}

function t(key: keyof typeof PROMPTS, lang: DetectedLanguage, ...args: string[]): string {
  const val = PROMPTS[key][lang]
  return typeof val === 'function' ? (val as (...a: string[]) => string)(...args) : val
}

// ─── Session ──────────────────────────────────────────────────────────────────

async function getConversation(phone: string): Promise<Conversation> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('wa_conversations')
    .select('*')
    .eq('wa_phone', phone)
    .single()
  if (error && error.code !== 'PGRST116') {
    console.error('[wa-intake] getConversation error:', error.message)
  }
  return data ?? { wa_phone: phone, state: 'idle', draft: {} }
}

async function saveConversation(conv: Conversation): Promise<void> {
  const supabase = createServerClient()
  const { error } = await supabase
    .from('wa_conversations')
    .upsert({ wa_phone: conv.wa_phone, state: conv.state, draft: conv.draft, updated_at: new Date().toISOString() })
  if (error) console.error('[wa-intake] saveConversation error:', error.message)
}

async function clearConversation(phone: string): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('wa_conversations').delete().eq('wa_phone', phone)
}

// ─── Entry point ──────────────────────────────────────────────────────────────

export async function handleInboundMessage(
  from: string,
  text: string | null,
  type: string,
  mediaId: string | null,
): Promise<void> {
  console.log('[wa-intake] from:', from, 'type:', type)

  // Handle voice notes — transcribe first
  let messageText = text
  if (type === 'audio' && mediaId) {
    console.log('[wa-intake] transcribing audio:', mediaId)
    try {
      const { buffer, mimeType } = await downloadMedia(mediaId)
      messageText = await transcribeAudio(buffer, mimeType)
      console.log('[wa-intake] transcribed:', messageText)
    } catch (err) {
      console.error('[wa-intake] transcription failed:', err)
      await sendWhatsAppMessage(from, 'Sorry, could not understand the voice note. Please type your message.')
      return
    }
  }

  if (!messageText) return

  const conv = await getConversation(from)
  const lang = conv.draft.language ?? 'en'
  console.log('[wa-intake] state:', conv.state, 'lang:', lang)

  switch (conv.state) {
    case 'idle':            return handleIdle(from, messageText, conv)
    case 'collecting_name': return handleName(from, messageText, conv)
    case 'collecting_ward': return handleWard(from, messageText, conv)
    case 'collecting_description': return handleDescription(from, messageText, conv)
    case 'collecting_door': return handleDoor(from, messageText, conv)
    case 'confirming':      return handleConfirming(from, messageText, conv)
  }
}

// ─── State handlers ───────────────────────────────────────────────────────────

async function handleIdle(from: string, text: string, conv: Conversation): Promise<void> {
  // Detect language from first message
  const extraction = await extractField('name', text)
  const lang = extraction.detectedLanguage

  await saveConversation({ ...conv, state: 'collecting_name', draft: { language: lang } })
  await sendWhatsAppMessage(from, t('welcome', lang))
}

async function handleName(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('name', text)
  console.log('[wa-intake] name extraction:', JSON.stringify(extraction))

  if (!extraction.value || !extraction.isValid) {
    await sendWhatsAppMessage(from, t('invalid_name', lang))
    return
  }

  const draft: WaDraft = { ...conv.draft, name: extraction.value }
  await saveConversation({ ...conv, state: 'collecting_ward', draft })
  await sendWhatsAppMessage(from, t('ask_ward', lang, extraction.value))
}

async function handleWard(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('ward', text)
  console.log('[wa-intake] ward extraction:', JSON.stringify(extraction))

  if (!extraction.value || !extraction.isValid) {
    await sendWhatsAppMessage(from, t('invalid_ward', lang))
    return
  }

  const draft: WaDraft = { ...conv.draft, ward: extraction.value }
  await saveConversation({ ...conv, state: 'collecting_description', draft })
  await sendWhatsAppMessage(from, t('ask_description', lang, extraction.value))
}

async function handleDescription(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('description', text)
  console.log('[wa-intake] description extraction:', JSON.stringify(extraction))

  // User wants to start a new complaint — reset ward/description but keep name
  if (extraction.isNewComplaint) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, t('new_complaint', lang, conv.draft.name ?? ''))
    return
  }

  if (!extraction.value || !extraction.isValid) {
    await sendWhatsAppMessage(from, t('invalid_description', lang))
    return
  }

  const draft: WaDraft = { ...conv.draft, description: extraction.value }
  await saveConversation({ ...conv, state: 'collecting_door', draft })
  await sendWhatsAppMessage(from, t('ask_door', lang))
}

async function handleDoor(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('door_no', text)
  console.log('[wa-intake] door extraction:', JSON.stringify(extraction))

  // New complaint mid-session
  if (extraction.isNewComplaint) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, t('new_complaint', lang, conv.draft.name ?? ''))
    return
  }

  const doorNo = extraction.value ?? 'skip'
  const draft: WaDraft = { ...conv.draft, door_no: doorNo }
  await saveConversation({ ...conv, state: 'confirming', draft })
  await sendWhatsAppMessage(from, t('confirm', lang, draft as unknown as string))
}

async function handleConfirming(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const lower = text.toLowerCase().trim()

  const isYes = ['yes', 'ok', 'okay', 'confirm', 'ஆம்', 'சரி', 'ஓக்கே', '1', 'y', 'haan', 'ha'].some(
    (w) => lower.includes(w),
  )
  const isNo = ['no', 'wrong', 'change', 'cancel', 'incorrect', 'இல்லை', 'தவறு', '2', 'n'].some(
    (w) => lower.includes(w),
  )

  // New complaint while confirming — keep name, reset rest
  const newComplaintCheck = await extractField('description', text)
  if (newComplaintCheck.isNewComplaint) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, t('new_complaint', lang, conv.draft.name ?? ''))
    return
  }

  if (isNo) {
    // Reset to start collecting again — keep name
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, t('ask_ward', lang, conv.draft.name ?? ''))
    return
  }

  if (!isYes) {
    await sendWhatsAppMessage(from, t('confirm_invalid', lang))
    return
  }

  // Submit the ticket
  await submitTicket(from, conv)
}

// ─── Ticket creation ──────────────────────────────────────────────────────────

async function submitTicket(from: string, conv: Conversation): Promise<void> {
  const { draft } = conv
  const lang = draft.language ?? 'en'

  try {
    const classification = await classifyComplaint(draft.description!)
    console.log('[wa-intake] classification:', JSON.stringify(classification))

    const result = await submitComplaint({
      submitter_name: draft.name ?? 'WhatsApp User',
      submitter_phone: from,
      ward: draft.ward!,
      door_no: draft.door_no !== 'skip' ? draft.door_no : undefined,
      department: classification.department,
      category: classification.category,
      title: draft.description!.slice(0, 80),
      description: draft.description!,
      language: lang,
    })

    console.log('[wa-intake] ticket created:', result.ticket_id)
    await clearConversation(from)
    await sendWhatsAppMessage(from, t('success', lang, result.ticket_id, result.priority))
  } catch (err) {
    console.error('[wa-intake] submitTicket error:', err)
    await sendWhatsAppMessage(from, t('error', lang))
  }
}
