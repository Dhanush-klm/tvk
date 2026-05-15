'use client'

import { useState } from 'react'
import { Mic, ChevronDown, ChevronUp, Phone, MapPin, Calendar } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { format } from 'date-fns'
import type { VoiceComplaint } from '@/lib/api/types'
import { ConvertDrawer } from './ConvertDrawer'

interface Props {
  initialItems: VoiceComplaint[]
}

export function VoiceComplaintQueue({ initialItems }: Props) {
  const t = useTranslations('voiceQueue')
  const [items, setItems] = useState(initialItems)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [convertingItem, setConvertingItem] = useState<VoiceComplaint | null>(null)

  function handleConverted(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setConvertingItem(null)
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mic className="w-7 h-7 text-gray-400" />
        </div>
        <p className="font-semibold text-gray-600">{t('empty')}</p>
        <p className="text-sm text-gray-400 mt-1">{t('emptyHint')}</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {items.map((item) => {
          const expanded = expandedId === item.id
          return (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Card header */}
              <div className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        item.language === 'ta'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {item.language === 'ta' ? 'தமிழ்' : 'English'}
                      </span>
                      <span className="text-xs bg-yellow-100 text-yellow-800 font-semibold px-2.5 py-1 rounded-full">
                        {t('pending')}
                      </span>
                    </div>

                    {/* Submitter info */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mb-3">
                      <span className="font-medium text-gray-700">
                        {item.submitter_name || t('anonymous')}
                      </span>
                      {item.submitter_phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {item.submitter_phone}
                        </span>
                      )}
                      {item.ward && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {item.ward}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(item.created_at), 'd MMM yyyy, h:mm a')}
                      </span>
                    </div>

                    {/* Transcript preview / full */}
                    <div className={`text-sm text-gray-700 leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>
                      {item.transcript}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setConvertingItem(item)}
                    className="flex-1 sm:flex-none bg-[#B71C1C] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors"
                  >
                    {t('convert')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    {expanded ? (
                      <><ChevronUp className="w-4 h-4" /> {t('showLess')}</>
                    ) : (
                      <><ChevronDown className="w-4 h-4" /> {t('showFull')}</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Convert drawer */}
      {convertingItem && (
        <ConvertDrawer
          item={convertingItem}
          onClose={() => setConvertingItem(null)}
          onConverted={handleConverted}
        />
      )}
    </>
  )
}
