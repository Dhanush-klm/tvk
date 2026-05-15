export default function TrackLoading() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="h-8 w-56 bg-gray-200 rounded mx-auto mb-2" />
        <div className="h-4 w-72 bg-gray-100 rounded mx-auto" />
      </div>

      {/* Search bar */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6">
        <div className="flex gap-2">
          <div className="flex-1 h-11 bg-gray-100 rounded-lg" />
          <div className="h-11 w-24 bg-gray-200 rounded-lg" />
        </div>
      </div>

      {/* Ticket card */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="h-3 w-16 bg-gray-200 rounded" />
              <div className="h-6 w-48 bg-gray-200 rounded" />
            </div>
            <div className="h-6 w-24 bg-gray-100 rounded-full" />
          </div>

          <div className="h-5 w-64 bg-gray-200 rounded" />

          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-4 w-32 bg-gray-100 rounded" />
            ))}
          </div>

          <div className="h-9 bg-gray-100 rounded-md" />
        </div>

        {/* Timeline card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-5">
          <div className="h-4 w-32 bg-gray-200 rounded" />

          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full shrink-0" />
              <div className="space-y-1.5 pt-1">
                <div className="h-4 w-36 bg-gray-200 rounded" />
                <div className="h-3 w-48 bg-gray-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
