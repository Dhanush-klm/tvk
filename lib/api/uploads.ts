import { fetchApi } from './client'
import type { SignedUploadUrlRequest, SignedUploadUrlResponse, MediaType } from './types'

export const uploadsApi = {
  getSignedUrl(data: SignedUploadUrlRequest) {
    return fetchApi<SignedUploadUrlResponse>('/api/uploads', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  confirm(data: { complaint_id: string; storage_path: string; media_type: MediaType }) {
    return fetchApi<{ ok: boolean }>('/api/uploads/confirm', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
}
