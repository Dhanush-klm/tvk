export default function ComplaintDetailLoading() {
  return (
    <div className="space-y-5 max-w-3xl animate-pulse">
      <div className="h-4 w-32 bg-gray-200 rounded" />

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <div className="h-5 w-48 bg-gray-200 rounded" />
            <div className="h-4 w-72 bg-gray-100 rounded" />
          </div>
          <div className="h-6 w-20 bg-gray-100 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-4 w-32 bg-gray-100 rounded" />
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 h-40" />
      <div className="bg-white rounded-xl border border-gray-200 p-5 h-32" />
    </div>
  )
}
