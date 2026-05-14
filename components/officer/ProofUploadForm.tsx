'use client'

import { useState, useRef } from 'react'
import { Upload, CheckCircle, Loader2, ImageIcon, X } from 'lucide-react'

interface Props {
  ticketId: string
}

interface UploadedPhoto {
  name: string
  path: string
}

export function ProofUploadForm({ ticketId }: Props) {
  const [uploading, setUploading] = useState(false)
  const [photos, setPhotos]       = useState<UploadedPhoto[]>([])
  const [error, setError]         = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    if (photos.length + files.length > 3) {
      setError('Maximum 3 proof photos allowed')
      return
    }

    setUploading(true)
    setError('')

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed')
        continue
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Each photo must be under 10 MB')
        continue
      }

      try {
        // Step 1 — get signed upload URL
        const urlRes = await fetch('/api/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            complaint_id: ticketId,
            file_name: file.name,
            media_type: 'proof',
            content_type: file.type,
          }),
        })
        if (!urlRes.ok) throw new Error('Failed to get upload URL')
        const { upload_url, storage_path } = await urlRes.json()

        // Step 2 — upload directly to Supabase Storage
        const uploadRes = await fetch(upload_url, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        })
        if (!uploadRes.ok) throw new Error('Upload failed')

        // Step 3 — confirm
        const confirmRes = await fetch('/api/uploads/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            complaint_id: ticketId,
            storage_path,
            media_type: 'proof',
            uploaded_by_role: 'officer',
          }),
        })
        if (!confirmRes.ok) throw new Error('Failed to save photo record')

        setPhotos((prev) => [...prev, { name: file.name, path: storage_path }])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed')
      }
    }

    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="space-y-3">
      {/* Uploaded list */}
      {photos.length > 0 && (
        <div className="space-y-1.5">
          {photos.map((p) => (
            <div key={p.path} className="flex items-center gap-2 text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{p.name}</span>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg flex items-center gap-1.5">
          <X className="w-3.5 h-3.5 shrink-0" />{error}
        </p>
      )}

      {/* Upload button */}
      {photos.length < 3 && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-lg py-4 text-sm text-gray-500 hover:border-[#B71C1C] hover:text-[#B71C1C] transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</>
            ) : (
              <><Upload className="w-4 h-4" /> Upload Proof Photo</>
            )}
          </button>
          <p className="text-xs text-gray-400 text-center">
            <ImageIcon className="w-3 h-3 inline mr-1" />
            JPG/PNG · Max 10 MB · Up to {3 - photos.length} more photo{3 - photos.length !== 1 ? 's' : ''}
          </p>
        </>
      )}
    </div>
  )
}
