import { BarChart2, Clock } from 'lucide-react'

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
      <div className="w-16 h-16 bg-[#FFF8DC] rounded-2xl flex items-center justify-center">
        <BarChart2 className="w-8 h-8 text-[#B71C1C]" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-gray-800">Analytics</h2>
        <p className="text-sm text-gray-500 mt-1 max-w-xs">
          Detailed charts and reports are coming soon — complaints by ward, SLA trends, officer response times, and resolution analytics.
        </p>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-gray-400">
        <Clock className="w-3.5 h-3.5" />
        <span>Coming in the next module</span>
      </div>
    </div>
  )
}
