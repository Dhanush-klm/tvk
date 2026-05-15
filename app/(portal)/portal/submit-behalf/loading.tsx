export default function SubmitBehalfLoading() {
  return (
    <div className="space-y-5 max-w-2xl animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#FFF8DC] rounded-lg shrink-0" />
        <div>
          <div className="h-6 w-36 bg-gray-200 rounded" />
          <div className="h-4 w-56 bg-gray-100 rounded mt-1.5" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3.5 w-24 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-100 rounded-lg" />
          </div>
        ))}
        <div className="h-10 w-32 bg-gray-200 rounded-lg mt-2" />
      </div>
    </div>
  )
}
