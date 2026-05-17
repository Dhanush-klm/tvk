'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { CategorySelector } from './CategorySelector'
import { GPSLocationField } from './GPSLocationField'
import { MediaUploadField } from './MediaUploadField'
import { VoiceRecordField } from './VoiceRecordField'
import { TicketReceipt } from './TicketReceipt'
import { publicApi, uploadsApi } from '@/lib/api'
import { ApiError } from '@/lib/api'
import type { Department, MediaType, SubmitComplaintResponse } from '@/lib/api/types'

function detectMediaType(file: File): MediaType {
  if (file.type.startsWith('image/')) return 'photo'
  if (file.type.startsWith('video/')) return 'video'
  return 'voice'
}

async function uploadFiles(complaintId: string, files: File[]) {
  for (const file of files) {
    const mediaType = detectMediaType(file)
    const { upload_url, storage_path } = await uploadsApi.getSignedUrl({
      complaint_id: complaintId,
      file_name: file.name,
      media_type: mediaType,
      content_type: file.type,
    })
    await fetch(upload_url, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    })
    await uploadsApi.confirm({ complaint_id: complaintId, storage_path, media_type: mediaType })
  }
}

// Maduravoyal constituency areas (Greater Chennai Corporation)
const MADURAVOYAL_AREAS = [
  'Maduravoyal',
  'Mogappair East',
  'Mogappair West',
  'Alapakkam',
  'Ramapuram',
  'Virugambakkam',
  'Saligramam',
  'Valasaravakkam',
  'Porur',
  'Koyambedu',
  'Thirumangalam',
  'Aminjikarai',
  'Arumbakkam',
  'Anna Nagar West Extension',
  'Padi',
  'Nerkundram',
  'Ayanambakkam',
  'Vanagaram',
  'Kamaraj Nagar',
  'Nehru Nagar (Mogappair)',
]

export function ComplaintForm() {
  const t = useTranslations('complaintForm')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [doorNo, setDoorNo] = useState('')
  const [ward, setWard] = useState('')
  const [department, setDepartment] = useState<Department | ''>('')
  const [category, setCategory] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [locationText, setLocationText] = useState('')
  const [gpsLat, setGpsLat] = useState<number | null>(null)
  const [gpsLng, setGpsLng] = useState<number | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [voiceFile, setVoiceFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SubmitComplaintResponse | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!department) return
    setError('')
    setSubmitting(true)

    try {
      const data = await publicApi.submit({
        submitter_name: name,
        submitter_phone: phone,
        door_no: doorNo || undefined,
        ward,
        department,
        category,
        title,
        description,
        location_text: locationText || undefined,
        gps_lat: gpsLat ?? undefined,
        gps_lng: gpsLng ?? undefined,
        language: 'en',
      })
      const allFiles = voiceFile ? [...files, voiceFile] : files
      if (allFiles.length > 0) {
        await uploadFiles(data.ticket_id, allFiles)
      }
      setResult(data)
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
    setName(''); setPhone(''); setDoorNo(''); setWard(''); setDepartment(''); setCategory('')
    setTitle(''); setDescription(''); setLocationText(''); setGpsLat(null)
    setGpsLng(null); setFiles([]); setVoiceFile(null); setError(''); setResult(null)
  }

  if (result) return <TicketReceipt result={result} onReset={reset} />

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* 1. Personal Details */}
      <section>
        <h3 className="text-sm font-semibold text-[#B71C1C] uppercase tracking-wide mb-3">
          {t('yourDetails')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('fullName')} <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('fullNamePlaceholder')}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('mobileNumber')} <span className="text-red-600">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('mobilePlaceholder')}
              required
              pattern="[0-9]{10}"
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('doorNo')}
          </label>
          <input
            type="text"
            value={doorNo}
            onChange={(e) => setDoorNo(e.target.value)}
            placeholder={t('doorNoPlaceholder')}
            className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
          />
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* 2. Location */}
      <section>
        <h3 className="text-sm font-semibold text-[#B71C1C] uppercase tracking-wide mb-3">
          {t('location')}
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('area')} <span className="text-red-600">*</span>
            </label>
            <select
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            >
              <option value="">{t('areaPlaceholder')}</option>
              {MADURAVOYAL_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <GPSLocationField
            locationText={locationText}
            gpsLat={gpsLat}
            gpsLng={gpsLng}
            onLocationTextChange={setLocationText}
            onGpsCapture={(lat, lng) => { setGpsLat(lat); setGpsLng(lng) }}
          />
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* 3. Complaint Details */}
      <section>
        <h3 className="text-sm font-semibold text-[#B71C1C] uppercase tracking-wide mb-3">
          {t('complaintDetails')}
        </h3>
        <div className="space-y-4">
          <CategorySelector
            department={department}
            category={category}
            onDepartmentChange={setDepartment}
            onCategoryChange={setCategory}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('subject')} <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('subjectPlaceholder')}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('description')} <span className="text-red-600">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('descriptionPlaceholder')}
              required
              rows={4}
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C] resize-none"
            />
          </div>
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* 4. Attachments */}
      <section>
        <h3 className="text-sm font-semibold text-[#B71C1C] uppercase tracking-wide mb-3">
          {t('attachments')}
        </h3>
        <VoiceRecordField
          hasRecording={!!voiceFile}
          onRecorded={(file) => setVoiceFile(file)}
          onClear={() => setVoiceFile(null)}
        />
        <MediaUploadField files={files} onFilesChange={setFiles} />
      </section>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#B71C1C] text-white py-3.5 rounded-md font-semibold text-base hover:bg-[#7F1212] transition-colors disabled:opacity-60"
      >
        {submitting
          ? files.length > 0 ? t('uploading') : t('submitting')
          : t('submit')}
      </button>
    </form>
  )
}
