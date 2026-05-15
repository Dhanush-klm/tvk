'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Square, Play, Pause, Trash2, CheckCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  onRecorded: (file: File) => void
  onClear: () => void
  hasRecording: boolean
}

const MAX_RECORDING_SECONDS = 300

type RecordState = 'idle' | 'recording' | 'recorded'

export function VoiceRecordField({ onRecorded, onClear, hasRecording }: Props) {
  const [state, setState] = useState<RecordState>(hasRecording ? 'recorded' : 'idle')
  const [seconds, setSeconds] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const t = useTranslations('voice')

  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<BlobPart[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioUrl = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (maxTimerRef.current) clearTimeout(maxTimerRef.current)
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current)
    }
  }, [])

  async function startRecording() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      mediaRecorder.current = recorder
      chunks.current = []

      recorder.ondataavailable = (e) => chunks.current.push(e.data)
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        const blob = new Blob(chunks.current, { type: 'audio/webm' })
        const file = new File([blob], `voice-complaint-${Date.now()}.webm`, { type: 'audio/webm' })
        if (audioUrl.current) URL.revokeObjectURL(audioUrl.current)
        audioUrl.current = URL.createObjectURL(blob)
        onRecorded(file)
        setState('recorded')
      }

      recorder.start()
      setState('recording')
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
      maxTimerRef.current = setTimeout(() => stopRecording(), MAX_RECORDING_SECONDS * 1000)
    } catch {
      setError(t('errorMic'))
    }
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current)
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current)
    mediaRecorder.current?.stop()
  }

  function togglePlayback() {
    if (!audioUrl.current) return
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl.current)
      audioRef.current.onended = () => setPlaying(false)
    }
    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      audioRef.current.play()
      setPlaying(true)
    }
  }

  function clear() {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (audioUrl.current) {
      URL.revokeObjectURL(audioUrl.current)
      audioUrl.current = null
    }
    setSeconds(0)
    setPlaying(false)
    setState('idle')
    onClear()
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60).toString().padStart(2, '0')
    const sec = (s % 60).toString().padStart(2, '0')
    return `${m}:${sec}`
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        {t('label')} <span className="text-gray-400 font-normal">({t('optional')})</span>
      </label>

      {state === 'idle' && (
        <button
          type="button"
          onClick={startRecording}
          className="flex items-center gap-2 px-5 py-3 bg-[#B71C1C] text-white rounded-md text-sm font-medium hover:bg-[#7F1212] transition-colors"
        >
          <Mic className="w-4 h-4" />
          {t('startRecording')}
        </button>
      )}

      {state === 'recording' && (
        <div className="flex items-center gap-4 bg-red-50 border border-red-200 rounded-md px-4 py-3">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm font-mono text-red-700 font-semibold">{formatTime(seconds)}</span>
          <span className="text-sm text-red-600 flex-1">{t('recording')} <span className="text-xs opacity-70">({t('maxDuration')})</span></span>
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700"
          >
            <Square className="w-3.5 h-3.5" /> {t('stop')}
          </button>
        </div>
      )}

      {state === 'recorded' && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-md px-4 py-3">
          <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
          <span className="text-sm text-green-700 flex-1 font-medium">
            {t('voiceRecorded')} ({formatTime(seconds)})
          </span>
          <button
            type="button"
            onClick={togglePlayback}
            className="p-1.5 text-green-700 hover:bg-green-100 rounded"
            title={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={clear}
            className="p-1.5 text-red-500 hover:bg-red-50 rounded"
            title="Delete recording"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
