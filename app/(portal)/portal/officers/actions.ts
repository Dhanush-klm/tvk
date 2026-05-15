'use server'

import { revalidatePath } from 'next/cache'
import { createOfficer, deleteOfficer } from '@/lib/services/officers'

export async function createOfficerAction(formData: FormData) {
  const name       = (formData.get('name')       as string)?.trim()
  const department = (formData.get('department') as string)?.trim()
  const phone      = (formData.get('phone')      as string)?.trim()
  const email      = (formData.get('email')      as string)?.trim()
  const password   = (formData.get('password')   as string)?.trim()

  if (!name || !department) throw new Error('Name and department are required')
  if (!email)               throw new Error('Email is required')
  if (!password || password.length < 8) throw new Error('Password must be at least 8 characters')

  await createOfficer({ name, department, phone, email, password })
  revalidatePath('/portal/officers')
}

export async function deleteOfficerAction(id: string) {
  await deleteOfficer(id)
  revalidatePath('/portal/officers')
}
