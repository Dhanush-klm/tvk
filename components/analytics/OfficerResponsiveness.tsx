import { UserCheck, AlertTriangle } from 'lucide-react'
import type { OfficerResponsivenessData } from '@/lib/services/analytics'

const responseColor = (hours: number | null) => {
  if (hours === null) return 'text-gray-400'
  if (hours <= 4)  return 'text-green-600'
  if (hours <= 8)  return 'text-yellow-600'
  return 'text-red-600'
}

const barColor = (hours: number | null) => {
  if (hours === null) return 'bg-gray-100'
  if (hours <= 4)  return 'bg-green-400'
  if (hours <= 8)  return 'bg-yellow-400'
  return 'bg-red-400'
}

const formatHours = (hours: number) => {
  if (hours < 1) return `${Math.round(hours * 60)}m`
  if (hours % 1 === 0) return `${hours}h`
  return `${hours}h`
}

interface Props {
  data: OfficerResponsivenessData[]
}

export function OfficerResponsiveness({ data }: Props) {
  const maxHours = Math.max(...data.map((d) => d.avg_response_hours ?? 0), 1)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-4">
        <UserCheck className="w-4 h-4 text-[#B71C1C]" />
        <h3 className="text-sm font-semibold text-gray-700">Officer Responsiveness</h3>
      </div>
      <p className="text-xs text-gray-400 mb-4">Avg time from assigned → started working</p>

      {data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">No officers yet</p>
      ) : (
        <div className="space-y-4">
          {data.map((d) => (
            <div key={d.officer_id}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">{d.officer_name}</span>
                  {d.avg_response_hours !== null && d.avg_response_hours > 8 && (
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
                      <AlertTriangle className="w-2.5 h-2.5" /> Slow
                    </span>
                  )}
                </div>
                <span className={`text-sm font-bold ${responseColor(d.avg_response_hours)}`}>
                  {d.avg_response_hours !== null ? formatHours(d.avg_response_hours) : 'No data'}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all ${barColor(d.avg_response_hours)}`}
                  style={{ width: d.avg_response_hours !== null ? `${Math.min(100, Math.round((d.avg_response_hours / maxHours) * 100))}%` : '0%' }}
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">{d.ticket_count} ticket{d.ticket_count !== 1 ? 's' : ''} assigned</p>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
        <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-full bg-green-400 inline-block" /> Under 4h</span>
        <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> 4–8h</span>
        <span className="flex items-center gap-1 text-[10px] text-gray-500"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" /> Over 8h</span>
      </div>
    </div>
  )
}
