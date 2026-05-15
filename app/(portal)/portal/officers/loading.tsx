export default function OfficersLoading() {
  return (
    <div className="space-y-5 max-w-3xl animate-pulse">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="h-6 w-24 bg-gray-200 rounded" />
          <div className="h-4 w-40 bg-gray-100 rounded mt-1.5" />
        </div>
        <div className="h-9 w-32 bg-gray-200 rounded-lg" />
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-3 h-16" />
        ))}
      </div>

      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 h-16" />
        ))}
      </div>
    </div>
  )
}
