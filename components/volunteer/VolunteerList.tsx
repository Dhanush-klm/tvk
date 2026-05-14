'use client'

import { useTransition } from 'react'
import { Trash2, MapPin, Phone, Mail, UserCheck } from 'lucide-react'
import { deleteVolunteerAction } from '@/app/(portal)/portal/volunteers/actions'
import type { Volunteer } from '@/lib/services/volunteers'

export function VolunteerList({ volunteers }: { volunteers: Volunteer[] }) {
  const [isPending, startTransition] = useTransition()

  if (volunteers.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
        <UserCheck className="w-8 h-8 text-gray-300 mx-auto mb-3" />
        <p className="text-sm text-gray-400 font-medium">No volunteers yet</p>
        <p className="text-xs text-gray-400 mt-1">Add booth workers to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {volunteers.map((v) => (
        <div
          key={v.id}
          className="bg-white rounded-xl border border-gray-200 px-4 py-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#FFF8DC] flex items-center justify-center shrink-0 text-sm font-bold text-[#B71C1C]">
              {v.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-semibold text-gray-800">{v.name}</p>
                {v.clerk_user_id && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-700 font-medium">Linked</span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <MapPin className="w-3 h-3" />{v.ward}
                </span>
                {v.phone && (
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Phone className="w-3 h-3" />{v.phone}
                  </span>
                )}
                {v.email && (
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Mail className="w-3 h-3" />{v.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            disabled={isPending}
            onClick={() => startTransition(() => deleteVolunteerAction(v.id))}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0 disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
