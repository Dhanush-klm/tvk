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
  email?: string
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

  const { data, error } = await supabase
    .from('officers')
    .insert({
      name: input.name,
      department: input.department,
      phone: input.phone || null,
      email: input.email || null,
    })
    .select('id, name, department, phone, email')
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function deleteOfficer(id: string): Promise<void> {
  const supabase = createServerClient()
  const { error } = await supabase.from('officers').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function getOfficerByClerkId(clerkUserId: string): Promise<Officer | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('officers')
    .select('id, name, department, phone, email')
    .eq('clerk_user_id', clerkUserId)
    .single()
  if (error || !data) return null
  return data
}

// Resolves officer for a signed-in user. If clerk_user_id is not yet linked,
// matches by email and sets it automatically — no webhook needed.
export async function resolveOfficerForUser(
  clerkUserId: string,
  email: string,
): Promise<Officer | null> {
  const supabase = createServerClient()

  // Fast path — already linked
  const { data: byId } = await supabase
    .from('officers')
    .select('id, name, department, phone, email')
    .eq('clerk_user_id', clerkUserId)
    .single()
  if (byId) return byId

  // Fallback — match by email and auto-link
  const { data: byEmail } = await supabase
    .from('officers')
    .select('id, name, department, phone, email')
    .eq('email', email)
    .single()
  if (!byEmail) return null

  await supabase
    .from('officers')
    .update({ clerk_user_id: clerkUserId })
    .eq('id', byEmail.id)

  return byEmail
}
