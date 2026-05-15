'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/services/auth'
import { createBroadcast } from '@/lib/services/broadcasts'

export async function createBroadcastAction(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Not signed in')

  const title    = (formData.get('title')    as string | null)?.trim() ?? ''
  const body     = (formData.get('body')     as string | null)?.trim() ?? ''
  const category = (formData.get('category') as string | null)?.trim() ?? ''

  if (!title)    throw new Error('Title is required')
  if (!body)     throw new Error('Message body is required')
  if (!category) throw new Error('Category is required')

  await createBroadcast({ title, body, category }, user.id)
  revalidatePath('/portal/broadcasts')
  redirect('/portal/broadcasts')
}
