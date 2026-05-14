import { createServerClient } from '@/lib/supabase/server'

export interface Volunteer {
  id: string
  name: string
  phone: string | null
  email: string | null
  ward: string
  clerk_user_id: string | null
}

export interface CreateVolunteerInput {
  name: string
  phone?: string
  email?: string
  ward: string
}

export async function listVolunteers(): Promise<Volunteer[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('volunteers')
    .select('id, name, phone, email, ward, clerk_user_id')
    .order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createVolunteer(input: CreateVolunteerInput): Promise<Volunteer> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('volunteers')
    .insert({
      name:  input.name,
      phone: input.phone || null,
      email: input.email || null,
      ward:  input.ward,
    })
    .select('id, name, phone, email, ward, clerk_user_id')
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteVolunteer(id: string): Promise<void> {
  const supabase = createServerClient()
  const { error } = await supabase.from('volunteers').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function resolveVolunteerForUser(
  clerkUserId: string,
  email: string,
): Promise<Volunteer | null> {
  const supabase = createServerClient()

  const { data: byId } = await supabase
    .from('volunteers')
    .select('id, name, phone, email, ward, clerk_user_id')
    .eq('clerk_user_id', clerkUserId)
    .single()
  if (byId) return byId

  const { data: byEmail } = await supabase
    .from('volunteers')
    .select('id, name, phone, email, ward, clerk_user_id')
    .eq('email', email)
    .single()
  if (!byEmail) return null

  await supabase
    .from('volunteers')
    .update({ clerk_user_id: clerkUserId })
    .eq('id', byEmail.id)

  return byEmail
}
