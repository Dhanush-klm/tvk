'use client'

import { useState } from 'react'
import { X, Mic } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { CategorySelector } from '@/components/complaints/CategorySelector'
import { publicApi, voiceComplaintsApi, ApiError } from '@/lib/api'
import type { VoiceComplaint, Department } from '@/lib/api/types'
import { AREA_KEYS, AREA_EN_VALUES } from '@/lib/constants/areas'

interface Props {
  item: VoiceComplaint
  onClose: () => void
  onConverted: (id: string) => void
}

export function ConvertDrawer({ item, onClose, onConverted }: Props) {
  const t = useTranslations('voiceQueue')
  const tForm = useTranslations('complaintForm')
  const tAreas = useTranslations('areas')

  const [name, setName] = useState(item.submitter_name ?? '')
  const [phone, setPhone] = useState(item.submitter_phone ?? '')
  const [ward, setWard] = useState(item.ward ?? '')
  const [department, setDepartment] = useState<Department | ''>('')
  const [category, setCategory] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState(item.transcript)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [ticketId, setTicketId] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!department || !name || !phone || !ward) return
    setError('')
    setSubmitting(true)

    try {
      const result = await publicApi.submit({
        submitter_name: name,
        submitter_phone: phone,
        ward,
        department,
        category,
        title,
        description,
        language: item.language,
      })
      await voiceComplaintsApi.markConverted(item.id, result.ticket_id)
      setTicketId(result.ticket_id)
      onConverted(item.id)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError(tForm('errorFallback'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-[#B71C1C]" />
            <h2 className="font-bold text-gray-800">{t('convertTitle')}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Transcript panel */}
          <div className="px-6 py-4 bg-amber-50 border-b border-amber-100">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">
              {t('citizenTranscript')}
            </p>
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
              {item.transcript}
            </p>
          </div>

          {/* Complaint form */}
          <form id="convert-form" onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{t('fillBelow')}</p>

            {/* Name + Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {tForm('fullName')} <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder={tForm('fullNamePlaceholder')}
                  className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {tForm('mobileNumber')} <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  pattern="[0-9]{10}"
                  placeholder={tForm('mobilePlaceholder')}
                  className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
                />
              </div>
            </div>

            {/* Area */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {tForm('area')} <span className="text-red-600">*</span>
              </label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
              >
                <option value="">{tForm('areaPlaceholder')}</option>
                {AREA_KEYS.map((key) => (
                  <option key={key} value={AREA_EN_VALUES[key]}>{tAreas(key)}</option>
                ))}
              </select>
            </div>

            {/* Department + Category */}
            <CategorySelector
              department={department}
              category={category}
              onDepartmentChange={setDepartment}
              onCategoryChange={setCategory}
            />

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {tForm('subject')} <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder={tForm('subjectPlaceholder')}
                className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
              />
            </div>

            {/* Description (pre-filled with transcript) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {tForm('description')} <span className="text-red-600">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C] resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-3 text-sm">
                {error}
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 shrink-0">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              form="convert-form"
              disabled={submitting}
              className="flex-1 bg-[#B71C1C] text-white py-2.5 rounded-md text-sm font-semibold hover:bg-[#7F1212] transition-colors disabled:opacity-50"
            >
              {submitting ? t('creating') : t('createComplaint')}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
