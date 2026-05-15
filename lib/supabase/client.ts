import { createBrowserClient } from '@supabase/ssr'

// Browser client — for client components (login form, etc.)
// Uses the anon key; session is managed via cookies by the middleware.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
