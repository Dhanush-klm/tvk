import { FileText, Clock, MapPin, CheckCircle } from 'lucide-react'
import { publicApi } from '@/lib/api'

export async function PublicStats() {
  let stats = {
    total_complaints: 0,
    resolved_complaints: 0,
    avg_resolution_days: null as number | null,
    wards_covered: 0,
  }

  try {
    stats = await publicApi.stats()
  } catch {
    // show zeros on error
  }

  const items = [
    {
      icon: FileText,
      label: 'Complaints Received',
      value: stats.total_complaints.toLocaleString(),
    },
    {
      icon: CheckCircle,
      label: 'Resolved',
      value: stats.resolved_complaints.toLocaleString(),
    },
    {
      icon: Clock,
      label: 'Avg. Resolution',
      value: stats.avg_resolution_days != null ? `${stats.avg_resolution_days} days` : '—',
    },
    {
      icon: MapPin,
      label: 'Wards Covered',
      value: stats.wards_covered.toString(),
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <Icon className="w-5 h-5 text-[#B71C1C] mx-auto mb-1" />
          <p className="text-lg font-bold text-gray-800">{value}</p>
          <p className="text-xs text-gray-500">{label}</p>
        </div>
      ))}
    </div>
  )
}
