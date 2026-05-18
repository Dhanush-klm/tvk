'use server'

import { submitComplaint } from '@/lib/services/complaints'
import { getCurrentUser } from '@/lib/services/auth'
import { resolveVolunteerForUser } from '@/lib/services/volunteers'
import type { SubmitComplaintResponse } from '@/lib/api/types'

export async function submitOnBehalfAction(
  formData: FormData,
): Promise<SubmitComplaintResponse> {
  const submitter_name  = (formData.get('submitter_name')  as string)?.trim()
  const submitter_phone = (formData.get('submitter_phone') as string)?.trim()
  const ward            = (formData.get('ward')            as string)?.trim()
  const department      = (formData.get('department')      as string)?.trim()
  const category        = (formData.get('category')        as string)?.trim()
  const title           = (formData.get('title')           as string)?.trim()
  const description     = (formData.get('description')     as string)?.trim()
  const location_text   = (formData.get('location_text')   as string)?.trim()

  if (!submitter_name)  throw new Error('Citizen name is required')
  if (!submitter_phone) throw new Error('Citizen phone is required')
  if (!ward)            throw new Error('Ward is required')
  if (!department)      throw new Error('Department is required')
  if (!category)        throw new Error('Category is required')
  if (!title)           throw new Error('Title is required')
  if (!description)     throw new Error('Description is required')

  const user = await getCurrentUser()
  const volunteer = user ? await resolveVolunteerForUser(user.id) : null

  return submitComplaint({
    submitter_name,
    submitter_phone,
    ward,
    department: department as import('@/lib/api/types').Department,
    category,
    title,
    description,
    location_text: location_text || undefined,
    language: 'en',
    submitted_by_volunteer_id: volunteer?.id,
  })
}
