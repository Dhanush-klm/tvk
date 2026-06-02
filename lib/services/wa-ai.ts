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

export type DetectedLanguage = 'ta' | 'en'

export interface FieldExtraction {
  value: string | null        // extracted value, null if not found
  isValid: boolean            // is the message a valid answer for this field?
  isNewComplaint: boolean     // user wants to start a fresh complaint
  detectedLanguage: DetectedLanguage
}

export interface ComplaintClassification {
  department: 'health' | 'eb' | 'pwd' | 'metro' | 'corporation'
  category: string
  summary: string
}

// Extract a specific field from a user message
export async function extractField(
  field: 'name' | 'ward' | 'description' | 'door_no',
  text: string,
): Promise<FieldExtraction> {
  const instructions: Record<string, string> = {
    name: `Extract the person's name. Accept any name format. Return the name as-is.`,
    ward: `Extract the ward or area name. Accept ANY format:
      - Numbers: "12", "Ward 12", "12th ward"
      - Area names: "Porur", "Maduravoyal", "Porur ward", "Anna Nagar"
      - Tamil: "வார்டு 12", "பொரூர்"
      Return it as provided by the user — do NOT convert area names to "Ward X".
      Only return null if no ward or area is mentioned at all.`,
    description: `Extract the complaint description. Must be at least a few words describing an actual civic issue.
      Return null if the message is too vague (like just "yes" or "ok") or not a complaint.`,
    door_no: `Extract a door number, house number, or address.
      If user says "skip", "no", "none", "இல்லை" — return "skip".
      Return null only if no address-related content found.`,
  }

  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You process WhatsApp messages for a Tamil Nadu civic grievance platform.
Understand Tamil, English, and Tamil-English mixed messages.

Task: ${instructions[field]}

Also detect:
- isNewComplaint: true if user says they want to file a NEW or DIFFERENT complaint (e.g. "I have another issue", "new complaint", "வேறு புகார்")
- detectedLanguage: "ta" if mostly Tamil, "en" if mostly English

Return JSON: { "value": string|null, "isValid": boolean, "isNewComplaint": boolean, "detectedLanguage": "ta"|"en" }`,
      },
      { role: 'user', content: text },
    ],
  })
  return JSON.parse(res.choices[0].message.content!)
}

// Classify complaint into department + category after description is collected
export async function classifyComplaint(description: string): Promise<ComplaintClassification> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `Classify this Tamil Nadu civic complaint.
${DEPARTMENTS_CONTEXT}
Pick the closest match. Summary = 1 sentence in English.
Return JSON: { "department": "health|eb|pwd|metro|corporation", "category": "exact category name", "summary": "1 sentence summary" }`,
      },
      { role: 'user', content: description },
    ],
  })
  return JSON.parse(res.choices[0].message.content!)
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
