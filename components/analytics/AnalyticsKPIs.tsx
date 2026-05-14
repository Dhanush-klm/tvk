import { FileText, CheckCircle, AlertTriangle, Clock } from 'lucide-react'
import type { AnalyticsData } from '@/lib/services/analytics'

export function AnalyticsKPIs({ data }: { data: AnalyticsData }) {
  const resolutionPct = data.total > 0 ? Math.round((data.resolved / data.total) * 100) : 0

  const cards = [
    { label: 'Total Complaints', value: data.total, sub: 'All time', icon: FileText, bg: 'bg-blue-50', color: 'text-blue-700', iconColor: 'text-blue-500' },
    { label: 'Resolution Rate', value: `${resolutionPct}%`, sub: `${data.resolved} resolved`, icon: CheckCircle, bg: 'bg-green-50', color: 'text-green-700', iconColor: 'text-green-500' },
    { label: 'SLA Breached', value: data.sla_breached, sub: 'Active overdue', icon: AlertTriangle, bg: data.sla_breached > 0 ? 'bg-red-50' : 'bg-gray-50', color: data.sla_breached > 0 ? 'text-red-700' : 'text-gray-500', iconColor: data.sla_breached > 0 ? 'text-red-500' : 'text-gray-400' },
    { label: 'Avg Resolution', value: data.avg_resolution_days != null ? `${data.avg_resolution_days}d` : '—', sub: data.sla_compliance_pct != null ? `${data.sla_compliance_pct}% within SLA` : 'No data yet', icon: Clock, bg: 'bg-yellow-50', color: 'text-yellow-700', iconColor: 'text-yellow-500' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map(({ label, value, sub, icon: Icon, bg, color, iconColor }) => (
        <div key={label} className={`${bg} rounded-xl p-4`}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <Icon className={`w-4 h-4 ${iconColor}`} />
          </div>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
        </div>
      ))}
    </div>
  )
}
