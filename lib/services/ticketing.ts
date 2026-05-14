import type { Department, Priority } from '@/lib/api/types'

const DEPT_CODES: Record<Department, string> = {
  health: 'HEALTH',
  eb: 'EB',
  pwd: 'PWD',
  metro: 'METRO',
  corporation: 'CORP',
}

const PRIORITY_BY_DEPT: Record<Department, Priority> = {
  health: 'high',
  eb: 'medium',
  pwd: 'medium',
  metro: 'low',
  corporation: 'low',
}

export function generateTicketId(department: Department): string {
  const code = DEPT_CODES[department]
  const year = new Date().getFullYear()
  const seq = Math.floor(Math.random() * 999999).toString().padStart(6, '0')
  return `TVK-${code}-${year}-${seq}`
}

export function derivePriority(department: Department): Priority {
  return PRIORITY_BY_DEPT[department]
}
