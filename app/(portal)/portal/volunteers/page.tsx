export const dynamic = 'force-dynamic'

import { listVolunteers } from '@/lib/services/volunteers'
import { AddVolunteerForm } from '@/components/volunteer/AddVolunteerForm'
import { VolunteerList } from '@/components/volunteer/VolunteerList'
import { UserCheck } from 'lucide-react'

export default async function VolunteersPage() {
  const volunteers = await listVolunteers()

  const wardCount = new Set(volunteers.map((v) => v.ward)).size

  return (
    <div className="space-y-5 max-w-3xl">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-[#B71C1C]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Volunteers</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {volunteers.length} volunteer{volunteers.length !== 1 ? 's' : ''}
              {wardCount > 0 && ` across ${wardCount} ward${wardCount > 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <AddVolunteerForm />
      </div>

      {/* List */}
      <VolunteerList volunteers={volunteers} />
    </div>
  )
}
