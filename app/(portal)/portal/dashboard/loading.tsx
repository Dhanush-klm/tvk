export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-6 w-32 bg-gray-200 rounded" />
        <div className="h-4 w-56 bg-gray-100 rounded mt-1.5" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 h-28" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 h-64" />
        <div className="bg-white rounded-xl border border-gray-200 h-64" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 h-64" />
    </div>
  )
}
