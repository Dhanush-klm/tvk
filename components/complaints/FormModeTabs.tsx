'use client'

import { useState } from 'react'
import { FileText, Mic } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  typeForm: React.ReactNode
  voiceForm: React.ReactNode
}

export function FormModeTabs({ typeForm, voiceForm }: Props) {
  const t = useTranslations('home')
  const [mode, setMode] = useState<'type' | 'voice'>('type')

  return (
    <div>
      {/* Tab bar */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6 gap-1">
        <button
          type="button"
          onClick={() => setMode('type')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors ${
            mode === 'type'
              ? 'bg-white text-[#B71C1C] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          {t('tabType')}
        </button>
        <button
          type="button"
          onClick={() => setMode('voice')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors ${
            mode === 'voice'
              ? 'bg-white text-[#B71C1C] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Mic className="w-4 h-4" />
          {t('tabVoice')}
        </button>
      </div>

      {mode === 'type' ? typeForm : voiceForm}
    </div>
  )
}
