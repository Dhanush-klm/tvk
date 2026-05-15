import { NextRequest } from 'next/server'
import { apiError } from '@/lib/api/route-helpers'

export async function POST(req: NextRequest) {
  const key = process.env.ELEVENLABS_API_KEY
  if (!key) return apiError('config_error', 'STT service not configured', 500)

  const formData = await req.formData()
  const audio = formData.get('audio') as File | null
  const language = (formData.get('language') as string) || 'en'

  if (!audio) return apiError('missing_audio', 'No audio provided', 400)

  const body = new FormData()
  body.append('file', audio, 'recording.webm')
  body.append('model_id', 'scribe_v1')
  body.append('language_code', language)

  const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
    method: 'POST',
    headers: { 'xi-api-key': key },
    body,
  })

  if (!res.ok) {
    return apiError('transcription_failed', 'Transcription failed', 502)
  }

  const data = await res.json() as { text?: string }
  return Response.json({ transcript: data.text ?? '' })
}
