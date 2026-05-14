import { fetchApi } from './client'
import type {
  SubmitComplaintRequest,
  SubmitComplaintResponse,
  TrackComplaintResponse,
} from './types'

export const publicApi = {
  submit(data: SubmitComplaintRequest) {
    return fetchApi<SubmitComplaintResponse>('/api/public/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  track(ticketId: string) {
    return fetchApi<TrackComplaintResponse>(
      `/api/public/track?ticket_id=${encodeURIComponent(ticketId)}`,
    )
  },
}
