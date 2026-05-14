import { createServerClient } from '@/lib/supabase/server'
import type { SignedUploadUrlRequest, SignedUploadUrlResponse, MediaType } from '@/lib/api/types'

const BUCKET: Record<string, string> = {
  photo:   'complaint-media',
  video:   'complaint-media',
  voice:   'complaint-media',
  before:  'officer-proof',
  proof:   'officer-proof',
}

export async function createSignedUploadUrl(
  data: SignedUploadUrlRequest,
): Promise<SignedUploadUrlResponse> {
  const supabase = createServerClient()
  const bucket = BUCKET[data.media_type] ?? 'complaint-media'
  const timestamp = Date.now()
  const sanitized = data.file_name.replace(/[^a-zA-Z0-9.\-_]/g, '_')
  const storage_path = `${data.complaint_id}/${timestamp}-${sanitized}`

  const { data: signed, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(storage_path)

  if (error) throw new Error(error.message)

  return { upload_url: signed.signedUrl, storage_path }
}

export async function saveComplaintMedia(data: {
  complaint_id: string
  storage_path: string
  media_type: MediaType
  uploaded_by_role?: string
}): Promise<void> {
  const supabase = createServerClient()

  const { error } = await supabase.from('complaint_media').insert({
    complaint_id: data.complaint_id,
    type: data.media_type,
    storage_path: data.storage_path,
    uploaded_by_role: data.uploaded_by_role ?? 'citizen',
  })

  if (error) throw new Error(error.message)
}

export async function getMediaSignedUrls(
  items: { storage_path: string; type: string }[],
): Promise<{ storage_path: string; type: string; url: string }[]> {
  const supabase = createServerClient()

  const results = await Promise.all(
    items.map(async (item) => {
      const bucket = ['proof', 'before'].includes(item.type) ? 'officer-proof' : 'complaint-media'
      const { data } = await supabase.storage
        .from(bucket)
        .createSignedUrl(item.storage_path, 3600) // 1 hour
      return { ...item, url: data?.signedUrl ?? '' }
    }),
  )

  return results.filter((r) => r.url !== '')
}
