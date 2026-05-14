import { FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import type { DashboardMetrics } from '@/lib/api/types'

interface Props {
  metrics: DashboardMetrics
}

export function DashboardKPIs({ metrics }: Props) {
  const cards = [
    {
      label: 'Total Complaints',
      value: metrics.total,
      icon: FileText,
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      valueColor: 'text-blue-700',
    },
    {
      label: 'Pending',
      value: metrics.pending,
      icon: Clock,
      bg: 'bg-yellow-50',
      iconColor: 'text-yellow-600',
      valueColor: 'text-yellow-700',
    },
    {
      label: 'Resolved',
      value: metrics.resolved,
      icon: CheckCircle,
      bg: 'bg-green-50',
      iconColor: 'text-green-600',
      valueColor: 'text-green-700',
    },
    {
      label: 'SLA Breached',
      value: metrics.sla_breached,
      icon: AlertTriangle,
      bg: metrics.sla_breached > 0 ? 'bg-red-50' : 'bg-gray-50',
      iconColor: metrics.sla_breached > 0 ? 'text-red-600' : 'text-gray-400',
      valueColor: metrics.sla_breached > 0 ? 'text-red-700' : 'text-gray-500',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, bg, iconColor, valueColor }) => (
        <div key={label} className={`${bg} rounded-xl p-4 sm:p-5`}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <Icon className={`w-4 h-4 ${iconColor}`} />
          </div>
          <p className={`text-2xl sm:text-3xl font-bold ${valueColor}`}>
            {value.toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  )
}
