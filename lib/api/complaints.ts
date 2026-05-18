import { fetchApi } from './client'

export const complaintsApi = {
  markUrgent(ticketId: string): Promise<void> {
    return fetchApi(`/api/complaints/${encodeURIComponent(ticketId)}/urgent`, { method: 'POST' })
  },
  closeTicket(ticketId: string, note?: string): Promise<void> {
    return fetchApi(`/api/complaints/${encodeURIComponent(ticketId)}/close`, {
      method: 'POST',
      body: JSON.stringify({ note: note ?? null }),
    })
  },
  reopenTicket(ticketId: string, note?: string): Promise<void> {
    return fetchApi(`/api/complaints/${encodeURIComponent(ticketId)}/reopen`, {
      method: 'POST',
      body: JSON.stringify({ note: note ?? null }),
    })
  },
  verifyTicket(ticketId: string, confirmed: boolean): Promise<void> {
    return fetchApi(`/api/complaints/${encodeURIComponent(ticketId)}/verify`, {
      method: 'POST',
      body: JSON.stringify({ confirmed }),
    })
  },
}
