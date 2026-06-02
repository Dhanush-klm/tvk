import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const DEPARTMENTS_CONTEXT = `
Departments and their exact category names:
- health: "Government hospital issues", "PHC staffing shortages", "Ambulance delays", "Dengue / fogging request", "Water contamination", "Medical camp request"
- eb: "Power cuts", "Broken street lights", "Transformer issues", "Loose wires", "Voltage fluctuations"
- pwd: "Damaged roads", "Waterlogging", "Government building repairs", "Drainage issues", "Unsafe structures"
- metro: "Traffic diversions", "Construction nuisance", "Dust / noise complaints", "Access issues", "Pedestrian safety"
- corporation: "Garbage collection", "Sewage overflow", "Stray dogs", "Mosquito issues", "Park maintenance", "Encroachments"
`

export interface MessageExtraction {
  ward: string | null
  description: string | null
  name: string | null
  isValidInput: boolean
  detectedLanguage: 'ta' | 'en'
}

export interface ComplaintClassification {
  department: 'health' | 'eb' | 'pwd' | 'metro' | 'corporation'
  category: string
  summary: string
}

// Extract ward, description, name from any free-form message (Tamil/English/mixed)
export async function extractFromMessage(text: string): Promise<MessageExtraction> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You help a civic grievance platform in Tamil Nadu understand citizen WhatsApp messages.
Understand Tamil, English, and Tamil-English code-mixed messages.

Extract:
- ward: looks like "Ward 12", "12th ward", "வார்டு 12", a number, or an area name like "Maduravoyal". Normalize to "Ward X" format.
- description: the actual complaint or issue they are reporting.
- name: the person's name if they mention it.
- isValidInput: false only if the message is completely meaningless gibberish.
- detectedLanguage: "ta" if message is mostly Tamil, "en" if mostly English.

Return JSON: { "ward": string|null, "description": string|null, "name": string|null, "isValidInput": boolean, "detectedLanguage": "ta"|"en" }`,
      },
      { role: 'user', content: text },
    ],
  })
  return JSON.parse(res.choices[0].message.content!)
}

// Classify a complaint description into department + category
export async function classifyComplaint(description: string): Promise<ComplaintClassification> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You classify civic complaints for a Tamil Nadu grievance platform.
${DEPARTMENTS_CONTEXT}
Pick the closest department and category. Summary should be 1–2 sentences in English.
Return JSON: { "department": "health|eb|pwd|metro|corporation", "category": "exact category from list", "summary": "brief English summary" }`,
      },
      { role: 'user', content: description },
    ],
  })
  return JSON.parse(res.choices[0].message.content!)
}

// Generate a natural bot reply based on what info is still needed
export async function generateBotReply(opts: {
  language: 'ta' | 'en'
  missingFields: string[]
  draft: { ward?: string; description?: string }
  isInvalid?: boolean
}): Promise<string> {
  const { language, missingFields, draft, isInvalid } = opts

  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are the TVK Makkal Sevai WhatsApp bot, a civic grievance assistant for Tamil Nadu citizens.
Respond in ${language === 'ta' ? 'Tamil' : 'English'}. Be friendly, concise, and clear.
Do not use markdown, asterisks, or formatting. Plain text only.`,
      },
      {
        role: 'user',
        content: isInvalid
          ? `The citizen sent an unclear message. Ask them to describe their complaint simply.`
          : `We still need: ${missingFields.join(', ')}.
${draft.ward ? `Ward: ${draft.ward}` : ''}
${draft.description ? `Complaint: ${draft.description}` : ''}
Ask for only the missing information in one short message.`,
      },
    ],
  })
  return res.choices[0].message.content!.trim()
}

// Transcribe WhatsApp voice note using Whisper
export async function transcribeAudio(audioBuffer: Buffer, mimeType: string): Promise<string> {
  const ext = mimeType.includes('ogg') ? 'ogg' : mimeType.includes('mp4') ? 'mp4' : 'ogg'
  const file = new File([audioBuffer.buffer as ArrayBuffer], `voice.${ext}`, { type: mimeType })
  const transcription = await openai.audio.transcriptions.create({
    file,
    model: 'whisper-1',
  })
  return transcription.text
}
