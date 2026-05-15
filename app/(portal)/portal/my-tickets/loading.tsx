export default function MyTicketsLoading() {
  return (
    <div className="space-y-5 max-w-3xl animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg shrink-0" />
        <div>
          <div className="h-6 w-28 bg-gray-200 rounded" />
          <div className="h-4 w-48 bg-gray-100 rounded mt-1.5" />
        </div>
      </div>

      <div className="space-y-3">
        <div className="h-3 w-16 bg-gray-200 rounded" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border-2 border-gray-100 p-4 h-28" />
        ))}
      </div>
    </div>
  )
}
