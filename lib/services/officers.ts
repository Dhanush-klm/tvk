import { createServerClient } from '@/lib/supabase/server'

export interface Officer {
  id: string
  name: string
  department: string
  phone: string | null
  email: string | null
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
