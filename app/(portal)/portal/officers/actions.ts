'use server'

import { revalidatePath } from 'next/cache'
import { createOfficer, deleteOfficer } from '@/lib/services/officers'

export async function createOfficerAction(formData: FormData) {
  const name       = (formData.get('name') as string)?.trim()
  const department = (formData.get('department') as string)?.trim()
  const phone      = (formData.get('phone') as string)?.trim()
  const email      = (formData.get('email') as string)?.trim()

  if (!name || !department) throw new Error('Name and department are required')

  await createOfficer({ name, department, phone, email })
  revalidatePath('/portal/officers')
}

export async function deleteOfficerAction(id: string) {
  await deleteOfficer(id)
  revalidatePath('/portal/officers')
}
