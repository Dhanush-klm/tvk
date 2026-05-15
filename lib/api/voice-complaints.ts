import { fetchApi } from './client'
import type {
  SubmitVoiceComplaintRequest,
  SubmitVoiceComplaintResponse,
  VoiceComplaint,
} from './types'

export const voiceComplaintsApi = {
  submit: (data: SubmitVoiceComplaintRequest) =>
    fetchApi<SubmitVoiceComplaintResponse>('/api/public/voice-complaint', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  list: () =>
    fetchApi<{ items: VoiceComplaint[]; total: number }>('/api/voice-complaints'),

  markConverted: (id: string, ticket_id: string) =>
    fetchApi<{ ok: boolean }>(`/api/voice-complaints/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ ticket_id }),
    }),
}
