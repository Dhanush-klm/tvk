export const dynamic = 'force-dynamic'

import { currentUser } from '@clerk/nextjs/server'
import { resolveVolunteerForUser } from '@/lib/services/volunteers'
import { SubmitOnBehalfForm } from '@/components/volunteer/SubmitOnBehalfForm'
import { Users } from 'lucide-react'

export default async function SubmitBehalfPage() {
  const user = await currentUser()
  if (!user) return null

  const email = user.emailAddresses[0]?.emailAddress ?? ''
  const volunteer = await resolveVolunteerForUser(user.id, email)

  if (!volunteer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-3">
        <div className="w-14 h-14 bg-yellow-50 rounded-xl flex items-center justify-center">
          <Users className="w-7 h-7 text-yellow-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Account not linked</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-xs">
            Your login is not linked to a volunteer record. Ask the MLA admin to add your email in the Volunteers section.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg flex items-center justify-center shrink-0">
          <Users className="w-5 h-5 text-[#B71C1C]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Submit on Behalf</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            File a complaint on behalf of a citizen in your ward
          </p>
        </div>
      </div>

      <SubmitOnBehalfForm volunteerName={volunteer.name} />
    </div>
  )
}
