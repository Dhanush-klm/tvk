export default function EscalationsLoading() {
  return (
    <div className="space-y-5 max-w-4xl animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-red-100 rounded-lg shrink-0" />
        <div>
          <div className="h-6 w-32 bg-gray-200 rounded" />
          <div className="h-4 w-56 bg-gray-100 rounded mt-1.5" />
        </div>
      </div>

      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border-2 border-red-100 p-4 h-28" />
        ))}
      </div>
    </div>
  )
}
