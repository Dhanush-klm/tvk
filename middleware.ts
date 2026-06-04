import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/', '/track', '/transparency', '/announcements', '/login']
// /api/cron/ is public at middleware — the route enforces its own auth via CRON_SECRET bearer token.
// /api/webhooks/ is public — WhatsApp webhook calls carry no session cookie.
const PUBLIC_PREFIXES = ['/api/public/', '/api/stt', '/api/auth/', '/api/cron/', '/api/webhooks/', '/_next/', '/favicon']

function isPublic(pathname: string) {
  if (PUBLIC_PATHS.includes(pathname)) return true
  return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  let response = NextResponse.next({ request })

  // Refresh session cookies on every request (keeps JWT alive)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Public routes — no auth needed
  if (isPublic(pathname)) {
    // Redirect logged-in users away from /login
    if (pathname === '/login' && user) {
      const role = user.user_metadata?.role as string | undefined
      return NextResponse.redirect(new URL(roleHome(role), request.url))
    }
    return response
  }

  // Protected routes — must be signed in
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const role = user.user_metadata?.role as string | undefined

  // Role-based portal access
  if (pathname.startsWith('/portal')) {
    if (role === 'officer' && !pathname.startsWith('/portal/my-tickets')) {
      return NextResponse.redirect(new URL('/portal/my-tickets', request.url))
    }
    const VOLUNTEER_PATHS = ['/portal/submit-behalf', '/portal/verify-work']
    if (role === 'volunteer' && !VOLUNTEER_PATHS.some((p) => pathname.startsWith(p))) {
      return NextResponse.redirect(new URL('/portal/submit-behalf', request.url))
    }
  }

  return response
}

function roleHome(role: string | undefined) {
  if (role === 'officer')   return '/portal/my-tickets'
  if (role === 'volunteer') return '/portal/submit-behalf'
  return '/portal/dashboard'
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
