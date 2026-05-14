'use server'

import { currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { updateComplaintStatusAsOfficer } from '@/lib/services/complaints'
import { resolveOfficerForUser } from '@/lib/services/officers'
import type { ComplaintStatus } from '@/lib/api/types'

export async function officerUpdateStatusAction(
  ticketId: string,
  status: ComplaintStatus,
  note: string,
) {
  const user = await currentUser()
  if (!user) throw new Error('Not signed in')

  const email = user.emailAddresses[0]?.emailAddress ?? ''
  const officer = await resolveOfficerForUser(user.id, email)
  if (!officer) throw new Error('Officer record not found for your account')

  if (!status) throw new Error('Please select a status')

  await updateComplaintStatusAsOfficer(ticketId, status, note || null)
  revalidatePath(`/portal/my-tickets/${ticketId}`)
  revalidatePath('/portal/my-tickets')
}
