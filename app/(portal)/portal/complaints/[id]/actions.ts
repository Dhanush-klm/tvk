'use server'

import { revalidatePath } from 'next/cache'
import { assignOfficerToComplaint, updateComplaintStatus } from '@/lib/services/complaints'
import type { ComplaintStatus } from '@/lib/api/types'

export async function assignOfficerAction(ticketId: string, officerId: string) {
  if (!officerId) throw new Error('Please select an officer')
  await assignOfficerToComplaint(ticketId, officerId)
  revalidatePath(`/portal/complaints/${ticketId}`)
}

export async function updateStatusAction(ticketId: string, status: ComplaintStatus, note: string) {
  if (!status) throw new Error('Please select a status')
  await updateComplaintStatus(ticketId, status, note || null)
  revalidatePath(`/portal/complaints/${ticketId}`)
}
