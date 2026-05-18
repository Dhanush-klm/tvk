import { fetchApi } from './client'
import type { UnreadCountResponse } from './types'

export const notificationsApi = {
  getUnreadCount(): Promise<UnreadCountResponse> {
    return fetchApi('/api/notifications/unread-count')
  },
  markAllRead(): Promise<void> {
    return fetchApi('/api/notifications/mark-read', { method: 'POST' })
  },
}
