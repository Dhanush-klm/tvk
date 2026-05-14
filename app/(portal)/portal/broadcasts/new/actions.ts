'use server'

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createBroadcast } from '@/lib/services/broadcasts'

export async function createBroadcastAction(formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error('Not signed in')

  const title    = (formData.get('title')    as string | null)?.trim() ?? ''
  const body     = (formData.get('body')     as string | null)?.trim() ?? ''
  const category = (formData.get('category') as string | null)?.trim() ?? ''

  if (!title)    throw new Error('Title is required')
  if (!body)     throw new Error('Message body is required')
  if (!category) throw new Error('Category is required')

  await createBroadcast({ title, body, category }, userId)
  revalidatePath('/portal/broadcasts')
  redirect('/portal/broadcasts')
}
