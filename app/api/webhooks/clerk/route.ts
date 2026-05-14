import { NextRequest, NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { createServerClient } from '@/lib/supabase/server'

interface ClerkEmailAddress {
  email_address: string
  id: string
}

interface ClerkUserPayload {
  id: string
  first_name: string | null
  last_name: string | null
  email_addresses: ClerkEmailAddress[]
  primary_email_address_id: string | null
  public_metadata: Record<string, unknown>
}

interface ClerkWebhookEvent {
  type: string
  data: ClerkUserPayload
}

export async function POST(req: NextRequest) {
  const secret = process.env.CLERK_WEBHOOK_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  // Verify signature
  const svixId        = req.headers.get('svix-id')
  const svixTimestamp = req.headers.get('svix-timestamp')
  const svixSignature = req.headers.get('svix-signature')

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 })
  }

  const body = await req.text()
  const wh = new Webhook(secret)

  let event: ClerkWebhookEvent
  try {
    event = wh.verify(body, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as ClerkWebhookEvent
  } catch {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 })
  }

  const supabase = createServerClient()
  const user = event.data

  const primaryEmail = user.email_addresses.find(
    (e) => e.id === user.primary_email_address_id,
  )?.email_address ?? null

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || null

  if (event.type === 'user.created' || event.type === 'user.updated') {
    // Sync clerk_user_id to officers table if email matches
    if (primaryEmail) {
      await supabase
        .from('officers')
        .update({ clerk_user_id: user.id })
        .eq('email', primaryEmail)
    }

    // Sync to volunteers table if email matches
    if (primaryEmail) {
      await supabase
        .from('volunteers')
        .update({ clerk_user_id: user.id })
        .eq('email', primaryEmail)
    }
  }

  if (event.type === 'user.deleted') {
    // Clear clerk_user_id when user is deleted
    await supabase
      .from('officers')
      .update({ clerk_user_id: null })
      .eq('clerk_user_id', user.id)

    await supabase
      .from('volunteers')
      .update({ clerk_user_id: null })
      .eq('clerk_user_id', user.id)
  }

  return NextResponse.json({ ok: true })
}
