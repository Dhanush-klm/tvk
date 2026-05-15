'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Loader2, RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'

type STTLang = 'ta' | 'en'
type RecordState = 'idle' | 'recording' | 'transcribing' | 'done'

interface Props {
  onTranscript: (text: string) => void
  transcript: string
  onLangChange?: (lang: 'ta' | 'en') => void
}

export function STTField({ onTranscript, transcript, onLangChange }: Props) {
  const t = useTranslations('stt')
  const [lang, setLang] = useState<STTLang>('ta')
  const [recordState, setRecordState] = useState<RecordState>(transcript ? 'done' : 'idle')
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')

  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunks = useRef<BlobPart[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!transcript) setRecordState('idle')
  }, [transcript])

  async function startRecording() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      mediaRecorder.current = recorder
      chunks.current = []
      const capturedLang = lang

      recorder.ondataavailable = (e) => chunks.current.push(e.data)
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        sendToElevenLabs(capturedLang)
      }

      recorder.start()
      setRecordState('recording')
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
    } catch {
      setError(t('errorMic'))
    }
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current)
    setRecordState('transcribing')
    mediaRecorder.current?.stop()
  }

  async function sendToElevenLabs(language: STTLang) {
    const blob = new Blob(chunks.current, { type: 'audio/webm' })
    const form = new FormData()
    form.append('audio', blob, 'recording.webm')
    form.append('language', language)

    try {
      const res = await fetch('/api/stt', { method: 'POST', body: form })
      if (!res.ok) throw new Error()
      const data = await res.json() as { transcript?: string }
      onTranscript(data.transcript ?? '')
      setRecordState('done')
    } catch {
      setError(t('errorTranscribe'))
      setRecordState('idle')
    }
  }

  function clear() {
    onTranscript('')
    setSeconds(0)
    setError('')
    setRecordState('idle')
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60).toString().padStart(2, '0')
    const sec = (s % 60).toString().padStart(2, '0')
    return `${m}:${sec}`
  }

  const canSwitchLang = recordState === 'idle' || recordState === 'done'

  return (
    <div className="space-y-4">
      {/* Language selector */}
      <div className="flex gap-2 justify-center">
        {(['ta', 'en'] as STTLang[]).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => { if (canSwitchLang) { setLang(l); onLangChange?.(l) } }}
            disabled={!canSwitchLang}
            className={`text-xs font-semibold px-4 py-1.5 rounded-full border transition-colors disabled:opacity-50 ${
              lang === l
                ? 'bg-[#B71C1C] text-white border-[#B71C1C]'
                : 'text-gray-600 border-gray-300 hover:border-[#B71C1C] hover:text-[#B71C1C]'
            }`}
          >
            {l === 'ta' ? t('sttTamil') : t('sttEnglish')}
          </button>
        ))}
      </div>

      {/* Mic button */}
      <div className="flex flex-col items-center gap-2 py-4">
        {recordState === 'idle' && (
          <>
            <button
              type="button"
              onClick={startRecording}
              className="w-20 h-20 rounded-full bg-[#B71C1C] text-white flex items-center justify-center shadow-lg hover:bg-[#7F1212] transition-colors active:scale-95"
            >
              <Mic className="w-9 h-9" />
            </button>
            <p className="text-sm text-gray-500 mt-1">{t('tapToSpeak')}</p>
          </>
        )}

        {recordState === 'recording' && (
          <>
            <div className="relative flex items-center justify-center">
              {/* Soft wave rings */}
              <span className="absolute w-24 h-24 rounded-full bg-red-200 opacity-30 animate-ping [animation-delay:0ms]" />
              <span className="absolute w-32 h-32 rounded-full bg-red-100 opacity-20 animate-ping [animation-delay:300ms]" />
              <button
                type="button"
                onClick={stopRecording}
                className="relative z-10 w-20 h-20 rounded-full bg-[#B71C1C] text-white flex items-center justify-center shadow-lg"
              >
                <Mic className="w-9 h-9" />
              </button>
            </div>
            <p className="text-sm font-mono text-red-600 font-semibold mt-1">{formatTime(seconds)}</p>
            <p className="text-xs text-gray-400">{t('tapToStop')}</p>
          </>
        )}

        {recordState === 'transcribing' && (
          <>
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center shadow-inner">
              <Loader2 className="w-9 h-9 text-[#B71C1C] animate-spin" />
            </div>
            <p className="text-sm text-gray-500 mt-1">{t('transcribing')}</p>
          </>
        )}

        {recordState === 'done' && (
          <>
            <button
              type="button"
              onClick={clear}
              className="w-16 h-16 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200 transition-colors"
              title={t('tapToReRecord')}
            >
              <RotateCcw className="w-6 h-6" />
            </button>
            <p className="text-xs text-gray-400">{t('tapToReRecord')}</p>
          </>
        )}
      </div>

      {/* Transcript display */}
      {transcript ? (
        <div className="border border-green-200 rounded-md bg-green-50/40 px-4 py-3">
          <p className="text-xs text-green-700 font-medium mb-1.5">{t('transcript')}</p>
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{transcript}</p>
        </div>
      ) : (
        recordState === 'idle' && (
          <div className="border border-gray-200 rounded-md bg-gray-50 px-4 py-6 flex items-center justify-center">
            <p className="text-sm text-gray-400 italic text-center">{t('speakNow')}</p>
          </div>
        )
      )}

      {error && <p className="text-xs text-red-600 text-center">{error}</p>}
    </div>
  )
}
