'use client'

import { useTransition } from 'react'
import { Trash2, Phone, Mail, Building2 } from 'lucide-react'
import { deleteOfficerAction } from '@/app/(portal)/portal/officers/actions'
import type { Officer } from '@/lib/services/officers'

const DEPT_LABEL: Record<string, string> = {
  health:      'Health',
  eb:          'EB',
  pwd:         'PWD',
  metro:       'Metro',
  corporation: 'Corporation',
}

const DEPT_COLOR: Record<string, string> = {
  health:      'bg-blue-100 text-blue-700',
  eb:          'bg-yellow-100 text-yellow-800',
  pwd:         'bg-orange-100 text-orange-700',
  metro:       'bg-purple-100 text-purple-700',
  corporation: 'bg-green-100 text-green-700',
}

function OfficerRow({ officer }: { officer: Officer }) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(`Remove ${officer.name}? This cannot be undone.`)) return
    startTransition(() => deleteOfficerAction(officer.id))
  }

  return (
    <div className={`flex items-start sm:items-center justify-between gap-3 p-4 transition-opacity ${isPending ? 'opacity-50' : ''}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <p className="text-sm font-semibold text-gray-800">{officer.name}</p>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DEPT_COLOR[officer.department] ?? 'bg-gray-100 text-gray-600'}`}>
            {DEPT_LABEL[officer.department] ?? officer.department}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          {officer.phone && (
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{officer.phone}</span>
          )}
          {officer.email && (
            <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{officer.email}</span>
          )}
          {!officer.phone && !officer.email && (
            <span className="text-gray-400">No contact info</span>
          )}
        </div>
      </div>
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors shrink-0"
        title="Remove officer"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}

interface Props {
  officers: Officer[]
}

export function OfficerList({ officers }: Props) {
  if (officers.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
        <Building2 className="w-8 h-8 text-gray-300 mx-auto mb-2" />
        <p className="text-sm text-gray-400">No officers added yet.</p>
        <p className="text-xs text-gray-400 mt-1">Add officers above to start assigning complaints.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
      {officers.map((o) => <OfficerRow key={o.id} officer={o} />)}
    </div>
  )
}
