import { Clock, AlertTriangle } from 'lucide-react'
import type { DelayedDepartment } from '@/lib/services/analytics'

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corporation',
}

const DELAY_COLOR = (days: number | null) => {
  if (days === null) return 'text-gray-400'
  if (days >= 10) return 'text-red-600'
  if (days >= 5)  return 'text-orange-500'
  return 'text-green-600'
}

const BAR_COLOR = (days: number | null, max: number) => {
  if (!days || max === 0) return 'bg-gray-100'
  const pct = days / max
  if (pct >= 0.8) return 'bg-red-400'
  if (pct >= 0.5) return 'bg-orange-400'
  return 'bg-green-400'
}

interface Props {
  data: DelayedDepartment[]
}

export function MostDelayedDepartment({ data }: Props) {
  const max = Math.max(...data.map((d) => d.avg_resolution_days ?? 0), 1)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-[#B71C1C]" />
        <h3 className="text-sm font-semibold text-gray-700">Most Delayed Department</h3>
      </div>

      {data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">No data yet</p>
      ) : (
        <div className="space-y-3">
          {data.map((d) => (
            <div key={d.department}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">
                    {DEPT_LABEL[d.department] ?? d.department}
                  </span>
                  {d.sla_breached > 0 && (
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
                      <AlertTriangle className="w-2.5 h-2.5" />
                      {d.sla_breached} breached
                    </span>
                  )}
                </div>
                <span className={`text-sm font-bold ${DELAY_COLOR(d.avg_resolution_days)}`}>
                  {d.avg_resolution_days !== null ? `${d.avg_resolution_days}d avg` : 'No data'}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all ${BAR_COLOR(d.avg_resolution_days, max)}`}
                  style={{ width: `${Math.round(((d.avg_resolution_days ?? 0) / max) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">{d.total} total complaints</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
