'use client'

import { useRef } from 'react'
import { Paperclip, X, Image, Video, Mic } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
  files: File[]
  onFilesChange: (files: File[]) => void
}

const ICONS: Record<string, React.ReactNode> = {
  image: <Image className="w-4 h-4 text-blue-500" />,
  video: <Video className="w-4 h-4 text-purple-500" />,
  audio: <Mic className="w-4 h-4 text-green-500" />,
}

function fileIcon(file: File) {
  if (file.type.startsWith('image/')) return ICONS.image
  if (file.type.startsWith('video/')) return ICONS.video
  if (file.type.startsWith('audio/')) return ICONS.audio
  return <Paperclip className="w-4 h-4 text-gray-400" />
}

export function MediaUploadField({ files, onFilesChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const t = useTranslations('media')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return
    const selected = Array.from(e.target.files)
    onFilesChange([...files, ...selected])
    e.target.value = ''
  }

  function remove(index: number) {
    onFilesChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        {t('label')} <span className="text-gray-400 font-normal">({t('optional')})</span>
      </label>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 text-gray-600 rounded-md text-sm hover:border-[#B71C1C] hover:text-[#B71C1C] transition-colors w-full justify-center"
      >
        <Paperclip className="w-4 h-4" />
        {t('addFiles')}
      </button>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,video/mp4,audio/*"
        className="hidden"
        onChange={handleChange}
      />

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, i) => (
            <li key={i} className="flex items-center gap-2 bg-white border border-gray-200 rounded px-3 py-2 text-sm">
              {fileIcon(file)}
              <span className="flex-1 truncate text-gray-700">{file.name}</span>
              <span className="text-gray-400 text-xs">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
              <button type="button" onClick={() => remove(i)} className="text-gray-400 hover:text-red-500">
                <X className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
