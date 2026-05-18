import Image from 'next/image'
import { MapPin, Phone, Building2, Users } from 'lucide-react'

export function MLACard() {
  return (
    <div className="relative bg-white rounded-2xl shadow-md overflow-hidden mb-8 border border-gray-100">

      {/* ── Mobile layout (< sm) ─────────────────────────────── */}
      <div className="flex sm:hidden items-center gap-4 px-5 py-5">
        <div className="shrink-0 w-20 h-20 rounded-xl overflow-hidden ring-2 ring-[#B71C1C] ring-offset-2 shadow">
          <Image
            src="/rheva.jpg"
            alt="P. Rhevanth Charan"
            width={80}
            height={80}
            className="w-full h-full object-cover object-[center_20%]"
            priority
          />
        </div>
        <div className="flex-1 min-w-0">
          <span className="inline-block bg-[#FFF8DC] text-[#7F1212] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest mb-1.5">
            Maduravoyal MLA
          </span>
          <h2 className="text-lg font-extrabold text-gray-900 leading-tight">P. Rhevanth Charan</h2>
          <p className="text-xs text-gray-500 mt-0.5 leading-snug">
            பி. ரேவந்த் சரண் — மதுரவாயல் தொகுதி சட்டமன்ற உறுப்பினர்
          </p>
        </div>
      </div>

      {/* chips + contact — mobile */}
      <div className="flex sm:hidden flex-col gap-3 px-5 pb-5">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 bg-red-50 text-[#B71C1C] text-xs font-medium px-3 py-1.5 rounded-full border border-red-100">
            <Building2 className="w-3.5 h-3.5" />
            Tamilaga Vettri Kazhagam
          </span>
          <span className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-800 text-xs font-medium px-3 py-1.5 rounded-full border border-yellow-100">
            <Users className="w-3.5 h-3.5" />
            Maduravoyal Constituency
          </span>
        </div>
        <div className="flex flex-col gap-1.5 text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#B71C1C] shrink-0" />
            <span className="italic">Office location coming soon</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#B71C1C] shrink-0" />
            <span className="italic">Contact number coming soon</span>
          </div>
        </div>
      </div>

      {/* ── Desktop layout (sm+) ─────────────────────────────── */}
      <div className="hidden sm:flex flex-row min-h-[180px]">
        {/* Portrait photo */}
        <div className="relative w-44 shrink-0">
          <Image
            src="/rheva.jpg"
            alt="P. Rhevanth Charan"
            fill
            className="object-cover object-[center_15%]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-white" />
        </div>

        {/* Details */}
        <div className="flex-1 flex flex-col justify-center px-6 py-6 pl-8">
          <span className="inline-block bg-[#FFF8DC] text-[#7F1212] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest mb-2 self-start">
            Maduravoyal MLA
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight mb-0.5">
            P. Rhevanth Charan
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            பி. ரேவந்த் சரண் — மதுரவாயல் தொகுதி சட்டமன்ற உறுப்பினர்
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 bg-red-50 text-[#B71C1C] text-xs font-medium px-3 py-1.5 rounded-full border border-red-100">
              <Building2 className="w-3.5 h-3.5" />
              Tamilaga Vettri Kazhagam
            </span>
            <span className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-800 text-xs font-medium px-3 py-1.5 rounded-full border border-yellow-100">
              <Users className="w-3.5 h-3.5" />
              Maduravoyal Constituency
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B71C1C] shrink-0" />
              <span className="italic">Office location coming soon</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#B71C1C] shrink-0" />
              <span className="italic">Contact number coming soon</span>
            </div>
          </div>
        </div>
      </div>

      {/* TVK yellow bottom accent */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FFD700]" />
    </div>
  )
}
