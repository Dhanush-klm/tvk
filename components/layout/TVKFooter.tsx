import { getTranslations } from 'next-intl/server'

export async function TVKFooter() {
  const t = await getTranslations('footer')

  return (
    <footer className="bg-[#B71C1C] text-white py-4 px-6 mt-auto">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
        <p className="font-medium">{t('tagline')}</p>
        <p className="text-[#FFD700] font-medium">{t('tamil')}</p>
      </div>
      <div className="max-w-4xl mx-auto mt-2 text-center">
        <p className="text-xs text-[#FFD700] font-semibold tracking-wide">Maduravoyal Constituency</p>
      </div>
      <div className="max-w-4xl mx-auto mt-1 text-center">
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
    </footer>
  )
}
