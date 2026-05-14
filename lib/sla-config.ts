import type { Priority } from '@/lib/api/types'

export const SLA_HOURS: Record<Priority, number> = {
  urgent: 24,
  high: 72,
  medium: 168,
  low: 336,
}

export function computeSlaDeadline(priority: Priority): Date {
  const deadline = new Date()
  deadline.setHours(deadline.getHours() + SLA_HOURS[priority])
  return deadline
}
