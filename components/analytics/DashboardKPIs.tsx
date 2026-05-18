import { TrendingUp, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import type { DashboardMetrics } from '@/lib/api/types'

interface Props {
  metrics: DashboardMetrics
}

export function DashboardKPIs({ metrics }: Props) {
  const resolutionRate = metrics.total > 0
    ? Math.round((metrics.resolved / metrics.total) * 100)
    : 0

  const cards = [
    {
      label: 'Total Complaints',
      value: metrics.total.toLocaleString(),
      icon: TrendingUp,
      bg: 'bg-blue-50',
      iconColor: 'text-blue-500',
      valueColor: 'text-blue-700',
    },
    {
      label: 'Resolved',
      value: metrics.resolved.toLocaleString(),
      icon: CheckCircle,
      bg: 'bg-green-50',
      iconColor: 'text-green-500',
      valueColor: 'text-green-700',
    },
    {
      label: 'Pending',
      value: metrics.pending.toLocaleString(),
      icon: Clock,
      bg: 'bg-yellow-50',
      iconColor: 'text-yellow-500',
      valueColor: 'text-yellow-700',
    },
    {
      label: 'SLA Breached',
      value: metrics.sla_breached.toLocaleString(),
      icon: AlertTriangle,
      bg: metrics.sla_breached > 0 ? 'bg-red-50' : 'bg-gray-50',
      iconColor: metrics.sla_breached > 0 ? 'text-red-500' : 'text-gray-400',
      valueColor: metrics.sla_breached > 0 ? 'text-red-700' : 'text-gray-500',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, bg, iconColor, valueColor }) => (
        <div key={label} className={`${bg} rounded-2xl p-5 sm:p-6 flex flex-col items-center text-center`}>
          <Icon className={`w-7 h-7 ${iconColor} mb-3`} />
          <p className={`text-3xl sm:text-4xl font-bold ${valueColor} mb-1`}>{value}</p>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
        </div>
      ))}
    </div>
  )
}
