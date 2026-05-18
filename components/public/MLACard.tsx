import Image from 'next/image'
import { MapPin, Phone } from 'lucide-react'

export function MLACard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-8">
      {/* Photo */}
      <div className="shrink-0">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border-2 border-[#B71C1C] shadow">
          <Image
            src="/rheva.jpg"
            alt="P. Rhevanth Charan"
            width={112}
            height={112}
            className="w-full h-full object-cover object-[center_25%]"
            priority
          />
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 text-center sm:text-left">
        <div className="inline-block bg-[#FFF8DC] text-[#7F1212] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide mb-2">
          Maduravoyal MLA
        </div>
        <h2 className="text-xl font-bold text-gray-800">P. Rhevanth Charan</h2>
        <p className="text-sm text-gray-500 mb-3">
          பி. ரேவந்த் சரண் — மதுரவாயல் தொகுதி சட்டமன்ற உறுப்பினர்
        </p>

        <div className="space-y-1.5 text-sm text-gray-600">
          <div className="flex items-start gap-2 justify-center sm:justify-start">
            <MapPin className="w-4 h-4 text-[#B71C1C] shrink-0 mt-0.5" />
            <span>Rohini SilverScreens, 145, Poonamallee High Rd, Koyambedu, Chennai — 600107</span>
          </div>
          <div className="flex items-center gap-2 justify-center sm:justify-start">
            <Phone className="w-4 h-4 text-[#B71C1C] shrink-0" />
            <span className="text-gray-400 italic text-xs">Contact number coming soon</span>
          </div>
        </div>
      </div>
    </div>
  )
}
