import type { AnalyticsData } from '@/lib/services/analytics'

const DEPT_LABEL: Record<string, string> = {
  health: 'Health', eb: 'EB', pwd: 'PWD', metro: 'Metro', corporation: 'Corporation',
}

export function TopCategoriesTable({ data }: { data: AnalyticsData['top_categories'] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-1">Top Problem Categories</h3>
      <p className="text-xs text-gray-400 mb-4">Most reported issues</p>
      {data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">No data yet</p>
      ) : (
        <div className="space-y-2">
          {data.map((item, i) => {
            const max = data[0].count
            const pct = Math.round((item.count / max) * 100)
            return (
              <div key={item.category}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-bold text-gray-400 w-4 shrink-0">{i + 1}</span>
                    <span className="text-xs font-medium text-gray-700 truncate">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span className="text-xs text-gray-400">{DEPT_LABEL[item.department]}</span>
                    <span className="text-xs font-bold text-[#B71C1C]">{item.count}</span>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#B71C1C]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
