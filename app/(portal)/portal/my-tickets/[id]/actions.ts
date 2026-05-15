'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/services/auth'
import { updateComplaintStatusAsOfficer } from '@/lib/services/complaints'
import { resolveOfficerForUser } from '@/lib/services/officers'
import type { ComplaintStatus } from '@/lib/api/types'

export async function officerUpdateStatusAction(
  ticketId: string,
  status: ComplaintStatus,
  note: string,
) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Not signed in')

  const officer = await resolveOfficerForUser(user.id)
  if (!officer) throw new Error('Officer record not found for your account')

  if (!status) throw new Error('Please select a status')

  await updateComplaintStatusAsOfficer(ticketId, status, note || null)
  revalidatePath(`/portal/my-tickets/${ticketId}`)
  revalidatePath('/portal/my-tickets')
}
