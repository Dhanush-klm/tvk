import { getTranslations } from 'next-intl/server'
import { ComplaintForm } from '@/components/complaints/ComplaintForm'
import { VoiceComplaintForm } from '@/components/complaints/VoiceComplaintForm'
import { PublicStats } from '@/components/public/PublicStats'
import { getPublicStats } from '@/lib/services/complaints'
import { FormModeTabs } from '@/components/complaints/FormModeTabs'
import { MLACard } from '@/components/public/MLACard'
import { ArrowDown } from 'lucide-react'

export default async function HomePage() {
  const t = await getTranslations()

  let stats = {
    total_complaints: 0,
    resolved_complaints: 0,
    avg_resolution_days: null as number | null,
    wards_covered: 0,
  }

  try {
    stats = await getPublicStats()
  } catch {
    // show zeros on error
  }

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-[#B71C1C] via-[#C62828] to-[#7F1212] overflow-hidden">
        {/* subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 40px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 40px)',
          }}
        />

        {/* TVK yellow top accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#FFD700]" />

        <div className="relative max-w-4xl mx-auto px-4 pt-14 pb-20 text-center">
          {/* badge */}
          <div className="inline-flex items-center gap-2 bg-[#FFD700]/20 border border-[#FFD700]/40 text-[#FFD700] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] animate-pulse" />
            {t('home.badge')}
          </div>

          {/* title */}
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight mb-3 tracking-tight">
            {t('home.title')}
          </h1>

          {/* Tamil subtitle */}
          <p className="text-[#FFD700] text-base sm:text-lg font-medium mb-3">
            உங்கள் பிரச்சினைகளை நாங்கள் தீர்ப்போம்
          </p>

          {/* English subtitle */}
          <p className="text-red-100 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
            {t('home.subtitle')}
          </p>

          {/* CTA */}
          <a
            href="#complaint-form"
            className="inline-flex items-center gap-2 bg-[#FFD700] text-[#7F1212] font-bold px-7 py-3 rounded-full shadow-lg hover:bg-yellow-300 transition-colors text-sm sm:text-base"
          >
            Submit a Complaint
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>

        {/* wave bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-10 sm:h-12 block" fill="#F5F5F5">
            <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 py-10">
        <MLACard />

        <PublicStats stats={stats} />

        {/* Form card */}
        <div id="complaint-form" className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <div className="border-l-4 border-[#B71C1C] pl-4 mb-6">
            <h2 className="text-xl font-bold text-gray-800">{t('home.formTitle')}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{t('home.formSubtitle')}</p>
          </div>

          <FormModeTabs
            typeForm={<ComplaintForm />}
            voiceForm={<VoiceComplaintForm />}
          />
        </div>
      </div>
    </>
  )
}
