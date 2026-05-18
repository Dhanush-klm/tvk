import { fetchApi } from './client'

export const complaintsApi = {
  markUrgent(ticketId: string): Promise<void> {
    return fetchApi(`/api/complaints/${encodeURIComponent(ticketId)}/urgent`, { method: 'POST' })
  },
}
