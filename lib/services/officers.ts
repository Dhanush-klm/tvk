import { createServerClient } from '@/lib/supabase/server'

export interface Officer {
  id: string
  name: string
  department: string
  phone: string | null
  email: string | null
}

export interface CreateOfficerInput {
  name: string
  department: string
  phone?: string
  email: string
  password: string
}

export async function listOfficers(department?: string): Promise<Officer[]> {
  const supabase = createServerClient()

  let query = supabase
    .from('officers')
    .select('id, name, department, phone, email')
    .order('name')

  if (department) query = query.eq('department', department)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createOfficer(input: CreateOfficerInput): Promise<Officer> {
  const supabase = createServerClient()

  // 1. Create auth user with officer role in metadata
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { role: 'officer' },
  })
  if (authError) throw new Error(authError.message)

  // 2. Insert officer record linked to the auth user
  const { data, error } = await supabase
    .from('officers')
    .insert({
      user_id:    authData.user.id,
      name:       input.name,
      department: input.department,
      phone:      input.phone || null,
      email:      input.email,
    })
    .select('id, name, department, phone, email')
    .single()

  if (error) {
    // Roll back the auth user if the DB insert fails
    await supabase.auth.admin.deleteUser(authData.user.id)
    throw new Error(error.message)
  }

  return data
}

export async function deleteOfficer(id: string): Promise<void> {
  const supabase = createServerClient()

  const { data: officer } = await supabase
    .from('officers')
    .select('user_id')
    .eq('id', id)
    .single()

  const { error } = await supabase.from('officers').delete().eq('id', id)
  if (error) throw new Error(error.message)

  if (officer?.user_id) {
    await supabase.auth.admin.deleteUser(officer.user_id)
  }
}

export async function resolveOfficerForUser(userId: string): Promise<Officer | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('officers')
    .select('id, name, department, phone, email')
    .eq('user_id', userId)
    .single()
  if (error || !data) return null
  return data
}
