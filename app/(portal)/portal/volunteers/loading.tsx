export default function VolunteersLoading() {
  return (
    <div className="space-y-5 max-w-3xl animate-pulse">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg shrink-0" />
          <div>
            <div className="h-6 w-28 bg-gray-200 rounded" />
            <div className="h-4 w-44 bg-gray-100 rounded mt-1.5" />
          </div>
        </div>
        <div className="h-9 w-36 bg-gray-200 rounded-lg" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 h-16" />
        ))}
      </div>
    </div>
  )
}
