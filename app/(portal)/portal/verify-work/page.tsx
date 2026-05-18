export const dynamic = 'force-dynamic'

import { getCurrentUser } from '@/lib/services/auth'
import { resolveVolunteerForUser } from '@/lib/services/volunteers'
import { getResolvedTicketsForVolunteer } from '@/lib/services/complaints'
import { VerifyWorkCard } from '@/components/volunteer/VerifyWorkCard'
import { ShieldCheck } from 'lucide-react'

export default async function VerifyWorkPage() {
  const user = await getCurrentUser()
  if (!user) return null

  const volunteer = await resolveVolunteerForUser(user.id)
  if (!volunteer) return null

  const tickets = await getResolvedTicketsForVolunteer(volunteer.ward)

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-[#B71C1C]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Verify Completed Work</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {volunteer.ward} ward · {tickets.length} ticket{tickets.length !== 1 ? 's' : ''} awaiting verification
          </p>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
          <ShieldCheck className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-400 font-medium">No tickets to verify</p>
          <p className="text-xs text-gray-400 mt-1">Resolved tickets from your ward will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <VerifyWorkCard key={ticket.ticket_id} ticket={ticket} />
          ))}
        </div>
      )}
    </div>
  )
}
