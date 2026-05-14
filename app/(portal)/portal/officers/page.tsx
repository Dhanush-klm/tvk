export const dynamic = 'force-dynamic'

import { listOfficers } from '@/lib/services/officers'
import { AddOfficerForm } from '@/components/officer/AddOfficerForm'
import { OfficerList } from '@/components/officer/OfficerList'

export default async function OfficersPage() {
  const officers = await listOfficers()

  const byDept = officers.reduce<Record<string, number>>((acc, o) => {
    acc[o.department] = (acc[o.department] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Officers</h2>
          <p className="text-sm text-gray-500 mt-0.5">{officers.length} officer{officers.length !== 1 ? 's' : ''} registered</p>
        </div>
        <AddOfficerForm />
      </div>

      {/* Dept summary */}
      {officers.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {['health', 'eb', 'pwd', 'metro', 'corporation'].map((dept) => (
            <div key={dept} className="bg-white border border-gray-200 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-gray-800">{byDept[dept] ?? 0}</p>
              <p className="text-xs text-gray-500 capitalize">{dept === 'eb' ? 'EB' : dept === 'pwd' ? 'PWD' : dept.charAt(0).toUpperCase() + dept.slice(1)}</p>
            </div>
          ))}
        </div>
      )}

      {/* List */}
      <OfficerList officers={officers} />
    </div>
  )
}
