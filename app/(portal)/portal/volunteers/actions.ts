'use server'

import { revalidatePath } from 'next/cache'
import { createVolunteer, deleteVolunteer } from '@/lib/services/volunteers'

export async function createVolunteerAction(formData: FormData) {
  const name     = (formData.get('name')     as string)?.trim()
  const phone    = (formData.get('phone')    as string)?.trim()
  const email    = (formData.get('email')    as string)?.trim()
  const ward     = (formData.get('ward')     as string)?.trim()
  const password = (formData.get('password') as string)?.trim()

  if (!name) throw new Error('Name is required')
  if (!ward) throw new Error('Ward is required')
  if (!email) throw new Error('Email is required')
  if (!password || password.length < 8) throw new Error('Password must be at least 8 characters')

  await createVolunteer({ name, phone, email, ward, password })
  revalidatePath('/portal/volunteers')
}

export async function deleteVolunteerAction(id: string) {
  await deleteVolunteer(id)
  revalidatePath('/portal/volunteers')
}
