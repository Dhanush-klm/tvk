import { ApiError } from './errors'
import type { ApiErrorBody } from './types'

export async function fetchApi<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const base = typeof window === 'undefined'
    ? process.env.NEXT_PUBLIC_APP_URL
      ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
    : ''

  const res = await fetch(`${base}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!res.ok) {
    const body: ApiErrorBody = await res.json().catch(() => ({
      error: { code: 'UNKNOWN', message: res.statusText },
    }))
    throw new ApiError(res.status, body.error.code, body.error.message)
  }

  return res.json() as Promise<T>
}
