'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { updateComplaintStatusAsOfficer } from '@/lib/services/complaints'
import { getOfficerByClerkId } from '@/lib/services/officers'
import type { ComplaintStatus } from '@/lib/api/types'

export async function officerUpdateStatusAction(
  ticketId: string,
  status: ComplaintStatus,
  note: string,
) {
  const { userId } = await auth()
  if (!userId) throw new Error('Not signed in')

  const officer = await getOfficerByClerkId(userId)
  if (!officer) throw new Error('Officer record not found for your account')

  if (!status) throw new Error('Please select a status')

  await updateComplaintStatusAsOfficer(ticketId, status, note || null)
  revalidatePath(`/portal/my-tickets/${ticketId}`)
  revalidatePath('/portal/my-tickets')
}
