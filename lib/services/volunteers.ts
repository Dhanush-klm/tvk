import { createServerClient } from '@/lib/supabase/server'

export interface Volunteer {
  id: string
  name: string
  phone: string | null
  email: string | null
  ward: string
  user_id: string | null
}

export interface CreateVolunteerInput {
  name: string
  phone?: string
  email: string
  ward: string
  password: string
}

export async function listVolunteers(): Promise<Volunteer[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('volunteers')
    .select('id, name, phone, email, ward, user_id')
    .order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createVolunteer(input: CreateVolunteerInput): Promise<Volunteer> {
  const supabase = createServerClient()

  // 1. Create auth user with volunteer role in metadata
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { role: 'volunteer' },
  })
  if (authError) throw new Error(authError.message)

  // 2. Insert volunteer record linked to the auth user
  const { data, error } = await supabase
    .from('volunteers')
    .insert({
      user_id: authData.user.id,
      name:    input.name,
      phone:   input.phone || null,
      email:   input.email,
      ward:    input.ward,
    })
    .select('id, name, phone, email, ward, user_id')
    .single()

  if (error) {
    await supabase.auth.admin.deleteUser(authData.user.id)
    throw new Error(error.message)
  }

  return data
}

export async function deleteVolunteer(id: string): Promise<void> {
  const supabase = createServerClient()

  const { data: volunteer } = await supabase
    .from('volunteers')
    .select('user_id')
    .eq('id', id)
    .single()

  const { error } = await supabase.from('volunteers').delete().eq('id', id)
  if (error) throw new Error(error.message)

  if (volunteer?.user_id) {
    await supabase.auth.admin.deleteUser(volunteer.user_id)
  }
}

export async function resolveVolunteerForUser(userId: string): Promise<Volunteer | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('volunteers')
    .select('id, name, phone, email, ward, user_id')
    .eq('user_id', userId)
    .single()
  if (error || !data) return null
  return data
}
