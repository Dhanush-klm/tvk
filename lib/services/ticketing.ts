import type { Department, Priority } from '@/lib/api/types'

const DEPT_CODES: Record<Department, string> = {
  health:      'HEALTH',
  eb:          'EB',
  pwd:         'PWD',
  metro:       'METRO',
  corporation: 'CORP',
}

const PRIORITY_BY_CATEGORY: Record<string, Priority> = {
  // Health — urgent threats first
  'Dengue / fogging request':      'urgent',
  'Water contamination':           'urgent',
  'Ambulance delays':              'urgent',
  'Government hospital issues':    'high',
  'PHC staffing shortages':        'high',
  'Medical camp request':          'low',

  // EB
  'Loose wires':                   'urgent',
  'Transformer issues':            'high',
  'Voltage fluctuations':          'high',
  'Power cuts':                    'medium',
  'Broken street lights':          'medium',

  // PWD
  'Unsafe structures':             'urgent',
  'Waterlogging':                  'high',
  'Drainage issues':               'high',
  'Damaged roads':                 'medium',
  'Government building repairs':   'medium',

  // Metro
  'Pedestrian safety':             'high',
  'Traffic diversions':            'medium',
  'Access issues':                 'medium',
  'Construction nuisance':         'low',
  'Dust / noise complaints':       'low',

  // Corporation
  'Sewage overflow':               'urgent',
  'Stray dogs':                    'high',
  'Mosquito issues':               'high',
  'Garbage collection':            'medium',
  'Encroachments':                 'medium',
  'Park maintenance':              'low',
}

const PRIORITY_BY_DEPT: Record<Department, Priority> = {
  health:      'high',
  eb:          'medium',
  pwd:         'medium',
  metro:       'low',
  corporation: 'low',
}

export function generateTicketId(department: Department): string {
  const code = DEPT_CODES[department]
  const year = new Date().getFullYear()
  const seq = Math.floor(Math.random() * 999999).toString().padStart(6, '0')
  return `TVK-${code}-${year}-${seq}`
}

export function derivePriority(department: Department, category?: string): Priority {
  if (category && PRIORITY_BY_CATEGORY[category]) {
    return PRIORITY_BY_CATEGORY[category]
  }
  return PRIORITY_BY_DEPT[department]
}
