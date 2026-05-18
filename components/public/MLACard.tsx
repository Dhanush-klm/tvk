import Image from 'next/image'
import { MapPin, Phone, Building2, Users } from 'lucide-react'

export function MLACard() {
  return (
    <div className="relative bg-white rounded-2xl shadow-md overflow-hidden mb-8 border border-gray-100">

      {/* Red gradient header band */}
      <div className="h-24 bg-gradient-to-r from-[#B71C1C] via-[#C62828] to-[#7F1212] relative">
        {/* TVK yellow accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FFD700]" />
      </div>

      {/* Body */}
      <div className="px-5 pb-5">
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12 sm:-mt-10 mb-4">

          {/* Photo — floats over the header */}
          <div className="shrink-0 relative z-10">
            <div className="w-24 h-24 rounded-xl overflow-hidden border-4 border-white shadow-lg">
              <Image
                src="/rheva.jpg"
                alt="P. Rhevanth Charan"
                width={96}
                height={96}
                className="w-full h-full object-cover object-[center_25%]"
                priority
              />
            </div>
          </div>

          {/* Name block — sits next to photo on desktop */}
          <div className="text-center sm:text-left pb-1">
            <span className="inline-block bg-[#FFF8DC] text-[#7F1212] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest mb-1.5">
              Maduravoyal MLA
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-tight">
              P. Rhevanth Charan
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              பி. ரேவந்த் சரண் — மதுரவாயல் தொகுதி சட்டமன்ற உறுப்பினர்
            </p>
          </div>
        </div>

        {/* Stats chips */}
        <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 bg-red-50 text-[#B71C1C] text-xs font-medium px-3 py-1.5 rounded-full border border-red-100">
            <Building2 className="w-3.5 h-3.5" />
            Tamilaga Vettri Kazhagam
          </span>
          <span className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-800 text-xs font-medium px-3 py-1.5 rounded-full border border-yellow-100">
            <Users className="w-3.5 h-3.5" />
            Maduravoyal Constituency
          </span>
        </div>

        {/* Contact row */}
        <div className="flex flex-col sm:flex-row gap-2 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#B71C1C] shrink-0" />
            <span className="italic">Office location coming soon</span>
          </div>
          <span className="hidden sm:block text-gray-200">•</span>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#B71C1C] shrink-0" />
            <span className="italic">Contact number coming soon</span>
          </div>
        </div>
      </div>
    </div>
  )
}
