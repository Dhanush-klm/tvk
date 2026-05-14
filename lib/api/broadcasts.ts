import { fetchApi } from './client'
import type { Broadcast, CreateBroadcastInput } from './types'

export const broadcastsApi = {
  list: (): Promise<Broadcast[]> =>
    fetchApi('/api/broadcasts'),

  create: (input: CreateBroadcastInput): Promise<Broadcast> =>
    fetchApi('/api/broadcasts', { method: 'POST', body: JSON.stringify(input) }),
}
