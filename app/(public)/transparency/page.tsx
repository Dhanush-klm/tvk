import { getTranslations } from 'next-intl/server'
import { getTransparencyStats } from '@/lib/services/transparency'
import { MonthlyTrendChart } from '@/components/public/MonthlyTrendChart'
import { MLACard } from '@/components/public/MLACard'
import { CheckCircle, Clock, TrendingUp, Award } from 'lucide-react'

const DEPT_KEY: Record<string, string> = {
  health:      'health',
  eb:          'eb',
  pwd:         'pwd',
  metro:       'metro',
  corporation: 'corporation',
}

export default async function TransparencyPage() {
  const stats = await getTransparencyStats()
  const t = await getTranslations()

  const resolutionRate = stats.total > 0
    ? Math.round((stats.resolved / stats.total) * 100)
    : 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">

      {/* Hero */}
      <div className="text-center">
        <div className="inline-block bg-[#B71C1C] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide mb-4">
          {t('transparency.badge')}
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('transparency.title')}</h1>
        <p className="text-gray-500 text-sm max-w-lg mx-auto">{t('transparency.subtitle')}</p>
      </div>

      <MLACard />

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, labelKey: 'totalComplaints', value: stats.total.toLocaleString(),           color: 'text-blue-700',     bg: 'bg-blue-50',   iconColor: 'text-blue-500' },
          { icon: CheckCircle,labelKey: 'resolved',        value: stats.resolved.toLocaleString(),         color: 'text-green-700',    bg: 'bg-green-50',  iconColor: 'text-green-500' },
          { icon: Clock,       labelKey: 'inProgress',     value: stats.in_progress.toLocaleString(),      color: 'text-yellow-700',   bg: 'bg-yellow-50', iconColor: 'text-yellow-500' },
          { icon: Award,       labelKey: 'resolutionRate', value: `${resolutionRate}%`,                    color: 'text-[#B71C1C]',    bg: 'bg-red-50',    iconColor: 'text-[#B71C1C]' },
        ].map(({ icon: Icon, labelKey, value, color, bg, iconColor }) => (
          <div key={labelKey} className={`${bg} rounded-xl p-4 text-center`}>
            <Icon className={`w-5 h-5 ${iconColor} mx-auto mb-2`} />
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1">{t(`transparency.${labelKey}` as Parameters<typeof t>[0])}</p>
          </div>
        ))}
      </div>

      {/* Avg resolution + SLA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{t('transparency.avgResolutionTime')}</p>
          <p className="text-3xl font-bold text-gray-800">
            {stats.avg_resolution_days != null
              ? t('transparency.days', { count: stats.avg_resolution_days })
              : '—'}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{t('transparency.slaCompliance')}</p>
          <p className="text-3xl font-bold text-gray-800">
            {stats.sla_compliance_pct != null ? `${stats.sla_compliance_pct}%` : '—'}
          </p>
          <p className="text-xs text-gray-400 mt-1">{t('transparency.resolvedWithinDeadline')}</p>
        </div>
      </div>

      {/* Monthly trend chart */}
      <MonthlyTrendChart data={stats.monthly_trend} />

      {/* By Department */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">{t('transparency.byDepartment')}</h3>
        {stats.by_department.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">{t('transparency.noData')}</p>
        ) : (
          <div className="space-y-3">
            {stats.by_department.map(({ department, total, resolved }) => {
              const pct = total > 0 ? Math.round((resolved / total) * 100) : 0
              const deptKey = DEPT_KEY[department] ?? department
              return (
                <div key={department}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-700">
                      {t(`departments.${deptKey}` as Parameters<typeof t>[0]) ?? department}
                    </span>
                    <span className="text-xs text-gray-500">
                      {t('transparency.resolvedOf', { resolved, total, pct })}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#B71C1C] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* By Ward */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">{t('transparency.byWard')}</h3>
        {stats.by_ward.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">{t('transparency.noData')}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {stats.by_ward.map(({ ward, total, resolved }) => {
              const pct = total > 0 ? Math.round((resolved / total) * 100) : 0
              return (
                <div key={ward} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-700 mb-1">{ward}</p>
                  <p className="text-lg font-bold text-gray-800">{total}</p>
                  <p className="text-xs text-gray-500">{t('transparency.wardPct', { pct })}</p>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer note */}
      <p className="text-center text-xs text-gray-400">
        {t('transparency.footer')}
      </p>
    </div>
  )
}
