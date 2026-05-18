import { getTranslations } from 'next-intl/server'
import { getTransparencyStats } from '@/lib/services/transparency'
import { MonthlyTrendChart } from '@/components/public/MonthlyTrendChart'
import { MLACard } from '@/components/public/MLACard'
import { CheckCircle, Clock, TrendingUp, Award, BarChart2, MapPin } from 'lucide-react'

const DEPT_KEY: Record<string, string> = {
  health:      'health',
  eb:          'eb',
  pwd:         'pwd',
  metro:       'metro',
  corporation: 'corporation',
}

function resolutionColor(pct: number) {
  if (pct >= 75) return 'bg-green-500'
  if (pct >= 40) return 'bg-yellow-400'
  return 'bg-[#B71C1C]'
}

function wardDotColor(pct: number) {
  if (pct >= 75) return 'bg-green-500'
  if (pct >= 40) return 'bg-yellow-400'
  return 'bg-red-500'
}

export default async function TransparencyPage() {
  const stats = await getTransparencyStats()
  const t = await getTranslations()

  const resolutionRate = stats.total > 0
    ? Math.round((stats.resolved / stats.total) * 100)
    : 0

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-[#B71C1C] via-[#C62828] to-[#7F1212] overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 40px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 40px)',
          }}
        />
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#FFD700]" />

        <div className="relative max-w-4xl mx-auto px-4 pt-12 pb-16 text-center">
          <div className="inline-flex items-center gap-2 bg-[#FFD700]/20 border border-[#FFD700]/40 text-[#FFD700] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700]" />
            {t('transparency.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-2">
            {t('transparency.title')}
          </h1>
          <p className="text-red-100 text-sm sm:text-base max-w-lg mx-auto">
            {t('transparency.subtitle')}
          </p>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-10 sm:h-12 block" fill="#F5F5F5">
            <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        <MLACard />

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: TrendingUp,  labelKey: 'totalComplaints', value: stats.total.toLocaleString(),      iconColor: 'text-blue-600',    bg: 'bg-blue-50',   border: 'border-blue-100',   value_color: 'text-blue-700'    },
            { icon: CheckCircle, labelKey: 'resolved',        value: stats.resolved.toLocaleString(),    iconColor: 'text-green-600',   bg: 'bg-green-50',  border: 'border-green-100',  value_color: 'text-green-700'   },
            { icon: Clock,       labelKey: 'inProgress',      value: stats.in_progress.toLocaleString(), iconColor: 'text-yellow-600',  bg: 'bg-yellow-50', border: 'border-yellow-100', value_color: 'text-yellow-700'  },
            { icon: Award,       labelKey: 'resolutionRate',  value: `${resolutionRate}%`,               iconColor: 'text-[#B71C1C]',   bg: 'bg-red-50',    border: 'border-red-100',    value_color: 'text-[#B71C1C]'   },
          ].map(({ icon: Icon, labelKey, value, iconColor, bg, border, value_color }) => (
            <div key={labelKey} className={`${bg} rounded-xl border ${border} p-5 text-center shadow-sm hover:shadow-md transition-shadow`}>
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm mb-3">
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <p className={`text-2xl font-extrabold ${value_color} leading-none mb-1`}>{value}</p>
              <p className="text-xs text-gray-500 font-medium">{t(`transparency.${labelKey}` as Parameters<typeof t>[0])}</p>
            </div>
          ))}
        </div>

        {/* Avg resolution + SLA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-purple-50 mb-3">
              <Clock className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{t('transparency.avgResolutionTime')}</p>
            <p className="text-4xl font-extrabold text-purple-700">
              {stats.avg_resolution_days != null
                ? t('transparency.days', { count: stats.avg_resolution_days })
                : '—'}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-green-50 mb-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{t('transparency.slaCompliance')}</p>
            <p className="text-4xl font-extrabold text-green-700">
              {stats.sla_compliance_pct != null ? `${stats.sla_compliance_pct}%` : '—'}
            </p>
            <p className="text-xs text-gray-400 mt-1">{t('transparency.resolvedWithinDeadline')}</p>
          </div>
        </div>

        {/* Monthly trend chart */}
        <MonthlyTrendChart data={stats.monthly_trend} />

        {/* By Department */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 border-l-4 border-[#B71C1C] pl-3 mb-5">
            <BarChart2 className="w-4 h-4 text-[#B71C1C]" />
            <h3 className="text-sm font-bold text-gray-700">{t('transparency.byDepartment')}</h3>
          </div>
          {stats.by_department.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">{t('transparency.noData')}</p>
          ) : (
            <div className="space-y-4">
              {stats.by_department.map(({ department, total, resolved }) => {
                const pct = total > 0 ? Math.round((resolved / total) * 100) : 0
                const deptKey = DEPT_KEY[department] ?? department
                return (
                  <div key={department}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-gray-700">
                        {t(`departments.${deptKey}` as Parameters<typeof t>[0]) ?? department}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">{t('transparency.resolvedOf', { resolved, total, pct })}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full text-white ${resolutionColor(pct)}`}>{pct}%</span>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${resolutionColor(pct)}`}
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
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 border-l-4 border-[#B71C1C] pl-3 mb-5">
            <MapPin className="w-4 h-4 text-[#B71C1C]" />
            <h3 className="text-sm font-bold text-gray-700">{t('transparency.byWard')}</h3>
          </div>
          {stats.by_ward.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">{t('transparency.noData')}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {stats.by_ward.map(({ ward, total, resolved }) => {
                const pct = total > 0 ? Math.round((resolved / total) * 100) : 0
                return (
                  <div key={ward} className="bg-gray-50 border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${wardDotColor(pct)}`} />
                      <p className="text-xs font-semibold text-gray-700 truncate">{ward}</p>
                    </div>
                    <p className="text-2xl font-extrabold text-gray-800 leading-none mb-1">{total}</p>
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
    </>
  )
}
