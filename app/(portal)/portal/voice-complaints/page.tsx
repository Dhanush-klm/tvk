import { getTranslations } from 'next-intl/server'
import { listVoiceComplaints } from '@/lib/services/voice-complaints'
import { VoiceComplaintQueue } from '@/components/voice-complaints/VoiceComplaintQueue'

export default async function VoiceComplaintsPage() {
  const t = await getTranslations('voiceQueue')
  const items = await listVoiceComplaints()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">{t('title')}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{t('subtitle')}</p>
      </div>
      <VoiceComplaintQueue initialItems={items} />
    </div>
  )
}
