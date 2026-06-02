import { createServerClient } from '@/lib/supabase/server'
import { sendWhatsAppMessage } from './whatsapp'
import { submitComplaint } from './complaints'

type BotState = 'idle' | 'collecting_ward' | 'collecting_description'

interface Session {
  phone: string
  state: BotState
  ward: string | null
  description: string | null
}

const APP_URL = 'https://tamilaga-vetri-kalagam.vercel.app'

async function getSession(phone: string): Promise<Session> {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('whatsapp_sessions')
    .select('*')
    .eq('phone', phone)
    .single()
  return data ?? { phone, state: 'idle', ward: null, description: null }
}

async function saveSession(session: Session): Promise<void> {
  const supabase = createServerClient()
  await supabase
    .from('whatsapp_sessions')
    .upsert({ ...session, updated_at: new Date().toISOString() })
}

async function clearSession(phone: string): Promise<void> {
  const supabase = createServerClient()
  await supabase.from('whatsapp_sessions').delete().eq('phone', phone)
}

export async function handleInboundMessage(from: string, text: string | null): Promise<void> {
  const message = text?.trim() ?? ''
  const session = await getSession(from)

  if (session.state === 'idle') {
    await saveSession({ ...session, state: 'collecting_ward' })
    await sendWhatsAppMessage(
      from,
      'நன்றி! TVK Makkal Sevai-க்கு வரவேற்கிறோம் 🙏\n\nஉங்கள் புகாரை பதிவு செய்ய, முதலில் உங்கள் ward எண் தெரிவிக்கவும்.\n(எ.கா: Ward 12)',
    )
    return
  }

  if (session.state === 'collecting_ward') {
    await saveSession({ ...session, state: 'collecting_description', ward: message })
    await sendWhatsAppMessage(
      from,
      `Ward "${message}" பதிவு செய்யப்பட்டது ✅\n\nஇப்போது உங்கள் புகாரை விவரமாக தெரிவிக்கவும்:`,
    )
    return
  }

  if (session.state === 'collecting_description') {
    const ward = session.ward ?? 'Unknown'
    const description = message
    const title = description.length > 80 ? description.slice(0, 80) : description

    try {
      const result = await submitComplaint({
        submitter_name: 'WhatsApp User',
        submitter_phone: from,
        ward,
        department: 'corporation',
        category: 'Garbage collection',
        title,
        description,
        language: 'ta',
      })

      await clearSession(from)
      await sendWhatsAppMessage(
        from,
        `✅ உங்கள் புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது!\n\n` +
        `Ticket ID: *${result.ticket_id}*\n` +
        `Priority: ${result.priority}\n\n` +
        `உங்கள் ticket-ஐ track செய்ய:\n${APP_URL}/track\n\n` +
        `நாங்கள் விரைவில் நடவடிக்கை எடுப்போம். நன்றி! 🙏`,
      )
    } catch {
      await sendWhatsAppMessage(
        from,
        'மன்னிக்கவும், ஒரு பிழை ஏற்பட்டது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
      )
    }
    return
  }
}
