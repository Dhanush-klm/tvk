import { createServerClient } from '@/lib/supabase/server'
import { sendWhatsAppMessage, downloadMedia } from './whatsapp'
import { submitComplaint } from './complaints'
import { saveComplaintMedia } from './uploads'
import { extractField, classifyComplaint, transcribeAudio } from './wa-ai'
import type { DetectedLanguage } from './wa-ai'

const APP_URL = 'https://tamilaga-vetri-kalagam.vercel.app'

// Mirrors web form fields exactly
interface WaDraft {
  name?: string
  ward?: string
  description?: string
  door_no?: string
  language?: DetectedLanguage
  photo_path?: string   // Supabase storage path after upload
  gps_lat?: number
  gps_lng?: number
  location_text?: string
}

type BotState =
  | 'idle'
  | 'collecting_name'
  | 'collecting_ward'
  | 'collecting_description'
  | 'collecting_photo'       // ask for optional photo
  | 'collecting_location'    // ask for optional location pin
  | 'collecting_door'
  | 'confirming'

interface Conversation {
  wa_phone: string
  state: BotState
  draft: WaDraft
}

// ─── Prompts ──────────────────────────────────────────────────────────────────

const MSG = {
  welcome: {
    en: 'Welcome to TVK Makkal Sevai 🙏\n\nI will help you register your complaint.\n\nWhat is your name?',
    ta: 'TVK மக்கள் சேவைக்கு வரவேற்கிறோம் 🙏\n\nஉங்கள் புகாரை பதிவு செய்கிறோம்.\n\nஉங்கள் பெயர் என்ன?',
  },
  ask_ward: {
    en: (name: string) => `Thank you ${name}!\n\nWhich ward or area are you from?\n(e.g. Ward 12 or Porur)`,
    ta: (name: string) => `நன்றி ${name}!\n\nநீங்கள் எந்த வார்டு அல்லது பகுதியில் இருக்கிறீர்கள்?\n(எ.கா: Ward 12 அல்லது பொரூர்)`,
  },
  ask_description: {
    en: (ward: string) => `Ward: ${ward} ✅\n\nPlease describe your complaint in detail:`,
    ta: (ward: string) => `வார்டு: ${ward} ✅\n\nஉங்கள் புகாரை விவரமாக தெரிவிக்கவும்:`,
  },
  ask_photo: {
    en: 'Do you have a photo of the issue?\n\nSend a photo now, or type "skip" to continue.',
    ta: 'பிரச்சனையின் புகைப்படம் இருக்கிறதா?\n\nபுகைப்படம் அனுப்பவும், இல்லையெனில் "skip" என்று தட்டச்சு செய்யவும்.',
  },
  ask_location: {
    en: 'Can you share your location?\n\nTap the 📎 attachment button → Location, or type "skip".',
    ta: 'உங்கள் இருப்பிடத்தை பகிர முடியுமா?\n\n📎 → Location என்று அனுப்பவும், இல்லையெனில் "skip" என்று தட்டச்சு செய்யவும்.',
  },
  ask_door: {
    en: 'What is your door number or address?\n(Type "skip" to skip)',
    ta: 'உங்கள் வீட்டு நம்பர் அல்லது முகவரி என்ன?\n("skip" என்று அனுப்பலாம்)',
  },
  photo_saved: {
    en: 'Photo received ✅',
    ta: 'புகைப்படம் பெறப்பட்டது ✅',
  },
  photo_failed: {
    en: 'Could not save the photo. Continuing without it.',
    ta: 'புகைப்படம் சேமிக்க முடியவில்லை. தொடர்கிறோம்.',
  },
  location_saved: {
    en: 'Location received ✅',
    ta: 'இருப்பிடம் பெறப்பட்டது ✅',
  },
  invalid_name: {
    en: 'Please tell me your name.',
    ta: 'உங்கள் பெயரை தெரிவிக்கவும்.',
  },
  invalid_ward: {
    en: 'Please provide your ward number or area name (e.g. Ward 12 or Porur).',
    ta: 'வார்டு எண் அல்லது பகுதி பெயர் தெரிவிக்கவும் (எ.கா: Ward 12 அல்லது பொரூர்).',
  },
  invalid_description: {
    en: 'Please describe your complaint in a few words.\n(e.g. "Road damaged near school", "No water supply for 2 days")',
    ta: 'புகாரை சுருக்கமாக விவரிக்கவும்.\n(எ.கா: "பள்ளி அருகே சாலை சேதம்", "2 நாட்களாக தண்ணீர் இல்லை")',
  },
  new_complaint: {
    en: (name: string) => `Sure ${name}! Let's register a new complaint.\n\nWhich ward or area?`,
    ta: (name: string) => `சரி ${name}! புதிய புகாரை பதிவு செய்வோம்.\n\nஎந்த வார்டு அல்லது பகுதி?`,
  },
  confirm: {
    en: (d: WaDraft) =>
      `Here is your complaint summary:\n\n` +
      `👤 Name: ${d.name}\n` +
      `📍 Ward: ${d.ward}\n` +
      (d.door_no && d.door_no !== 'skip' ? `🏠 Door: ${d.door_no}\n` : '') +
      (d.photo_path ? `📷 Photo: attached\n` : '') +
      (d.gps_lat ? `📌 Location: shared\n` : '') +
      `📝 Complaint: ${d.description}\n\n` +
      `Reply "yes" to submit or "no" to change.`,
    ta: (d: WaDraft) =>
      `உங்கள் புகார் விவரங்கள்:\n\n` +
      `👤 பெயர்: ${d.name}\n` +
      `📍 வார்டு: ${d.ward}\n` +
      (d.door_no && d.door_no !== 'skip' ? `🏠 வீட்டு நம்பர்: ${d.door_no}\n` : '') +
      (d.photo_path ? `📷 புகைப்படம்: இணைக்கப்பட்டது\n` : '') +
      (d.gps_lat ? `📌 இருப்பிடம்: பகிரப்பட்டது\n` : '') +
      `📝 புகார்: ${d.description}\n\n` +
      `"ஆம்" - சமர்ப்பிக்க | "இல்லை" - மாற்ற`,
  },
  confirm_prompt: {
    en: 'Reply "yes" to submit or "no" to make changes.',
    ta: '"ஆம்" என்று அனுப்பினால் சமர்ப்பிக்கப்படும், "இல்லை" என்றால் மாற்றலாம்.',
  },
  success: {
    en: (id: string, priority: string) =>
      `✅ Complaint submitted successfully!\n\nTicket ID: ${id}\nPriority: ${priority}\n\nTrack your complaint:\n${APP_URL}/track\n\nWe will update you on this number. Thank you! 🙏`,
    ta: (id: string, priority: string) =>
      `✅ புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது!\n\nTicket ID: ${id}\nPriority: ${priority}\n\nTrack செய்ய:\n${APP_URL}/track\n\nநன்றி! 🙏`,
  },
  error: {
    en: 'Sorry, something went wrong. Please try again.',
    ta: 'மன்னிக்கவும், பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
  },
}

function msg(key: keyof typeof MSG, lang: DetectedLanguage, ...args: string[]): string {
  const val = MSG[key][lang]
  return typeof val === 'function' ? (val as (...a: string[]) => string)(...args) : val
}

const SKIP_WORDS = ['skip', 'இல்லை', 'no', 'none', 'நேரடியாக', 'வேண்டாம்']
function isSkip(text: string) {
  return SKIP_WORDS.some((w) => text.toLowerCase().trim().includes(w))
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
  const { error } = await supabase.from('wa_conversations').upsert({
    wa_phone: conv.wa_phone,
    state: conv.state,
    draft: conv.draft,
    updated_at: new Date().toISOString(),
  })
  if (error) console.error('[wa-intake] saveConversation error:', error.message)
}

async function clearConversation(phone: string): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('wa_conversations').delete().eq('wa_phone', phone)
}

// ─── Media upload ─────────────────────────────────────────────────────────────

async function uploadPhotoToStorage(mediaId: string, phone: string): Promise<string | null> {
  try {
    const { buffer, mimeType } = await downloadMedia(mediaId)
    const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg'
    const path = `wa-temp/${phone.replace(/\+/g, '')}/${Date.now()}.${ext}`

    // Convert Buffer → Blob (Supabase storage requires Blob, not Node Buffer)
    const blob = new Blob([new Uint8Array(buffer)], { type: mimeType })

    const supabase = createServerClient()
    const { error } = await supabase.storage
      .from('complaint-media')
      .upload(path, blob, { contentType: mimeType })

    if (error) {
      console.error('[wa-intake] storage upload error:', error.message, error)
      throw error
    }
    console.log('[wa-intake] photo uploaded to:', path)
    return path
  } catch (err) {
    console.error('[wa-intake] photo upload failed:', err)
    return null
  }
}

// ─── Entry point ──────────────────────────────────────────────────────────────

export async function handleInboundMessage(
  from: string,
  text: string | null,
  type: string,
  mediaId: string | null,
  location: { latitude: number; longitude: number } | null,
): Promise<void> {
  console.log('[wa-intake] from:', from, 'type:', type, 'text:', text)

  // Transcribe voice notes
  let messageText = text
  if (type === 'audio' && mediaId) {
    console.log('[wa-intake] transcribing audio:', mediaId)
    try {
      const { buffer, mimeType } = await downloadMedia(mediaId)
      messageText = await transcribeAudio(buffer, mimeType)
      console.log('[wa-intake] transcribed:', messageText)
    } catch (err) {
      console.error('[wa-intake] transcription failed:', err)
      await sendWhatsAppMessage(from, 'Could not understand the voice note. Please type your message.')
      return
    }
  }

  const conv = await getConversation(from)
  console.log('[wa-intake] state:', conv.state, 'draft keys:', Object.keys(conv.draft))

  // Handle WhatsApp location pin — accepted in collecting_location state or any state
  if (type === 'location' && location) {
    if (conv.state === 'collecting_location') {
      await handleLocationReceived(from, location, conv)
      return
    }
  }

  // Handle image — accepted in collecting_photo state
  if (type === 'image' && mediaId) {
    if (conv.state === 'collecting_photo') {
      await handlePhotoReceived(from, mediaId, conv)
      return
    }
  }

  if (!messageText) return

  switch (conv.state) {
    case 'idle':                   return handleIdle(from, messageText, conv)
    case 'collecting_name':        return handleName(from, messageText, conv)
    case 'collecting_ward':        return handleWard(from, messageText, conv)
    case 'collecting_description': return handleDescription(from, messageText, conv)
    case 'collecting_photo':       return handlePhotoStep(from, messageText, conv)
    case 'collecting_location':    return handleLocationStep(from, messageText, conv)
    case 'collecting_door':        return handleDoor(from, messageText, conv)
    case 'confirming':             return handleConfirming(from, messageText, conv)
  }
}

// ─── State handlers ───────────────────────────────────────────────────────────

async function handleIdle(from: string, text: string, conv: Conversation): Promise<void> {
  const extraction = await extractField('name', text)
  const lang = extraction.detectedLanguage
  await saveConversation({ ...conv, state: 'collecting_name', draft: { language: lang } })
  await sendWhatsAppMessage(from, msg('welcome', lang))
}

async function handleName(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('name', text)
  if (!extraction.value || !extraction.isValid) {
    await sendWhatsAppMessage(from, msg('invalid_name', lang))
    return
  }
  const draft: WaDraft = { ...conv.draft, name: extraction.value }
  await saveConversation({ ...conv, state: 'collecting_ward', draft })
  await sendWhatsAppMessage(from, msg('ask_ward', lang, extraction.value))
}

async function handleWard(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('ward', text)
  if (!extraction.value || !extraction.isValid) {
    await sendWhatsAppMessage(from, msg('invalid_ward', lang))
    return
  }
  const draft: WaDraft = { ...conv.draft, ward: extraction.value }
  await saveConversation({ ...conv, state: 'collecting_description', draft })
  await sendWhatsAppMessage(from, msg('ask_description', lang, extraction.value))
}

async function handleDescription(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const extraction = await extractField('description', text)

  if (extraction.isNewComplaint) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, msg('new_complaint', lang, conv.draft.name ?? ''))
    return
  }

  if (!extraction.value || !extraction.isValid) {
    await sendWhatsAppMessage(from, msg('invalid_description', lang))
    return
  }

  const draft: WaDraft = { ...conv.draft, description: extraction.value }
  await saveConversation({ ...conv, state: 'collecting_photo', draft })
  await sendWhatsAppMessage(from, msg('ask_photo', lang))
}

async function handlePhotoReceived(from: string, mediaId: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const path = await uploadPhotoToStorage(mediaId, from)
  const draft: WaDraft = { ...conv.draft, ...(path ? { photo_path: path } : {}) }

  await sendWhatsAppMessage(from, path ? msg('photo_saved', lang) : msg('photo_failed', lang))
  await saveConversation({ ...conv, state: 'collecting_location', draft })
  await sendWhatsAppMessage(from, msg('ask_location', lang))
}

async function handlePhotoStep(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  // User typed something instead of sending a photo
  if (isSkip(text)) {
    await saveConversation({ ...conv, state: 'collecting_location' })
    await sendWhatsAppMessage(from, msg('ask_location', lang))
    return
  }
  // Not a skip, not a photo — remind them
  await sendWhatsAppMessage(from, lang === 'ta'
    ? 'புகைப்படம் அனுப்பவும் அல்லது "skip" என்று தட்டச்சு செய்யவும்.'
    : 'Please send a photo or type "skip" to continue.')
}

async function handleLocationReceived(
  from: string,
  location: { latitude: number; longitude: number },
  conv: Conversation,
): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  const draft: WaDraft = {
    ...conv.draft,
    gps_lat: location.latitude,
    gps_lng: location.longitude,
    location_text: `${location.latitude}, ${location.longitude}`,
  }
  await saveConversation({ ...conv, state: 'collecting_door', draft })
  await sendWhatsAppMessage(from, msg('location_saved', lang))
  await sendWhatsAppMessage(from, msg('ask_door', lang))
}

async function handleLocationStep(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'
  if (isSkip(text)) {
    await saveConversation({ ...conv, state: 'collecting_door' })
    await sendWhatsAppMessage(from, msg('ask_door', lang))
    return
  }
  await sendWhatsAppMessage(from, lang === 'ta'
    ? '📎 → Location என்று இருப்பிடத்தை பகிரவும் அல்லது "skip" என்று அனுப்பவும்.'
    : 'Tap 📎 → Location to share your location, or type "skip" to continue.')
}

async function handleDoor(from: string, text: string, conv: Conversation): Promise<void> {
  const lang = conv.draft.language ?? 'en'

  if (conv.draft && (await extractField('description', text)).isNewComplaint) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, msg('new_complaint', lang, conv.draft.name ?? ''))
    return
  }

  const extraction = await extractField('door_no', text)
  const doorNo = extraction.value ?? 'skip'
  const draft: WaDraft = { ...conv.draft, door_no: doorNo }
  await saveConversation({ ...conv, state: 'confirming', draft })
  await sendWhatsAppMessage(from, msg('confirm', lang, draft as unknown as string))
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

  const newCheck = await extractField('description', text)
  if (newCheck.isNewComplaint) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, msg('new_complaint', lang, conv.draft.name ?? ''))
    return
  }

  if (isNo) {
    const draft: WaDraft = { language: lang, name: conv.draft.name }
    await saveConversation({ ...conv, state: 'collecting_ward', draft })
    await sendWhatsAppMessage(from, msg('ask_ward', lang, conv.draft.name ?? ''))
    return
  }

  if (!isYes) {
    await sendWhatsAppMessage(from, msg('confirm_prompt', lang))
    return
  }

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
      location_text: draft.location_text,
      gps_lat: draft.gps_lat,
      gps_lng: draft.gps_lng,
      language: lang,
    })

    // Link uploaded photo to the ticket
    if (draft.photo_path) {
      await saveComplaintMedia({
        complaint_id: result.ticket_id,
        storage_path: draft.photo_path,
        media_type: 'photo',
        uploaded_by_role: 'citizen',
      })
    }

    console.log('[wa-intake] ticket created:', result.ticket_id)
    await clearConversation(from)
    await sendWhatsAppMessage(from, msg('success', lang, result.ticket_id, result.priority))
  } catch (err) {
    console.error('[wa-intake] submitTicket error:', err)
    await sendWhatsAppMessage(from, msg('error', lang))
  }
}
