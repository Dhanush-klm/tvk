'use client'

import { useState } from 'react'
import { CheckCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { STTField } from './STTField'
import { voiceComplaintsApi, ApiError } from '@/lib/api'

const MADURAVOYAL_AREAS = [
  'Maduravoyal', 'Mogappair East', 'Mogappair West', 'Alapakkam',
  'Ramapuram', 'Virugambakkam', 'Saligramam', 'Valasaravakkam',
  'Porur', 'Koyambedu', 'Thirumangalam', 'Aminjikarai',
  'Arumbakkam', 'Anna Nagar West Extension', 'Padi', 'Nerkundram',
  'Ayanambakkam', 'Vanagaram', 'Kamaraj Nagar', 'Nehru Nagar (Mogappair)',
]

export function VoiceComplaintForm() {
  const t = useTranslations('voiceComplaint')
  const tForm = useTranslations('complaintForm')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [doorNo, setDoorNo] = useState('')
  const [ward, setWard] = useState('')
  const [transcript, setTranscript] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Detect language from STTField via transcript (passed up through onTranscript)
  // lang state is owned by STTField; we read it via a separate prop
  const [lang, setLang] = useState<'ta' | 'en'>('ta')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!transcript.trim()) {
      setError(t('errorNoTranscript'))
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await voiceComplaintsApi.submit({
        submitter_name: name || undefined,
        submitter_phone: phone || undefined,
        door_no: doorNo || undefined,
        ward: ward || undefined,
        transcript,
        language: lang,
      })
      setSubmitted(true)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError(t('errorFallback'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setName(''); setPhone(''); setDoorNo(''); setWard(''); setTranscript('')
    setError(''); setSubmitted(false); setLang('ta')
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center py-10 px-6 space-y-5">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-9 h-9 text-green-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">{t('successTitle')}</h2>
          <p className="text-gray-500 mt-1 text-sm max-w-sm mx-auto">{t('successSubtitle')}</p>
        </div>
        <button
          onClick={reset}
          className="border border-gray-300 text-gray-700 px-5 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          {t('submitAnother')}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mic section */}
      <div className="text-center space-y-1 mb-2">
        <p className="text-sm text-gray-500">{t('instruction')}</p>
      </div>

      <STTField
        onTranscript={setTranscript}
        transcript={transcript}
        onLangChange={setLang}
      />

      {/* Optional details */}
      <div className="border-t border-gray-100 pt-5 space-y-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{t('optionalDetails')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{tForm('fullName')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tForm('fullNamePlaceholder')}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{tForm('mobileNumber')}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={tForm('mobilePlaceholder')}
              pattern="[0-9]{10}"
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{tForm('doorNo')}</label>
          <input
            type="text"
            value={doorNo}
            onChange={(e) => setDoorNo(e.target.value)}
            placeholder={tForm('doorNoPlaceholder')}
            className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{tForm('area')}</label>
          <select
            value={ward}
            onChange={(e) => setWard(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
          >
            <option value="">{tForm('areaPlaceholder')}</option>
            {MADURAVOYAL_AREAS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !transcript.trim()}
        className="w-full bg-[#B71C1C] text-white py-3.5 rounded-md font-semibold text-base hover:bg-[#7F1212] transition-colors disabled:opacity-50"
      >
        {submitting ? t('submitting') : t('submit')}
      </button>
    </form>
  )
}
