import { fetchApi } from './client'
import type { UnreadCountResponse, Notification } from './types'

export const notificationsApi = {
  getUnreadCount(): Promise<UnreadCountResponse> {
    return fetchApi('/api/notifications/unread-count')
  },
  getList(): Promise<Notification[]> {
    return fetchApi('/api/notifications/list')
  },
  markAllRead(): Promise<void> {
    return fetchApi('/api/notifications/mark-read', { method: 'POST' })
  },
  markOneRead(id: string): Promise<void> {
    return fetchApi('/api/notifications/mark-one-read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    })
  },
}
