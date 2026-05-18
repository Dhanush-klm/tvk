import { getTranslations } from 'next-intl/server'
import { MapPin, Phone } from 'lucide-react'

export async function TVKFooter() {
  const t = await getTranslations('footer')

  return (
    <footer className="bg-[#B71C1C] text-white py-6 px-6 mt-auto">
      <div className="max-w-4xl mx-auto space-y-4">

        {/* Top row — tagline */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
          <p className="font-medium">{t('tagline')}</p>
          <p className="text-[#FFD700] font-medium">{t('tamil')}</p>
        </div>

        {/* MLA office details */}
        <div className="border-t border-[#7F1212] pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs text-red-200">
          <div className="flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#FFD700]" />
            <a
              href="https://maps.google.com/?q=Rohini+SilverScreens,145,Poonamallee+High+Rd,Koyambedu,Chennai"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Rohini SilverScreens, 145, Poonamallee High Rd, Koyambedu, Chennai — 600107
            </a>
          </div>
          <div className="flex items-center gap-1.5 sm:ml-4">
            <Phone className="w-3.5 h-3.5 shrink-0 text-[#FFD700]" />
            <span className="italic opacity-70">Contact coming soon</span>
          </div>
        </div>

        {/* Bottom row — powered by */}
        <div className="text-center">
          <p className="text-xs text-red-200">Powered by{' '}
            <a
              href="https://www.pxlbrain.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white hover:text-[#FFD700] transition-colors"
            >
              PxlBrain
            </a>
          </p>
        </div>

      </div>
    </footer>
  )
}
