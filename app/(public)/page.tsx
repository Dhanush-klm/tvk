import { ComplaintForm } from '@/components/complaints/ComplaintForm'
import { PublicStats } from '@/components/public/PublicStats'
import { getPublicStats } from '@/lib/services/complaints'

export default async function HomePage() {
  let stats = {
    total_complaints: 0,
    resolved_complaints: 0,
    avg_resolution_days: null as number | null,
    wards_covered: 0,
  }

  try {
    stats = await getPublicStats()
  } catch {
    // show zeros on error
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-block bg-[#B71C1C] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide mb-4">
          MLA Constituency Office
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">
          Submit Your Complaint
        </h1>
        <p className="text-gray-500 text-base max-w-xl mx-auto">
          Share your grievance with the MLA office. We will route it to the right department and keep you updated.
        </p>
      </div>

      <PublicStats stats={stats} />

      {/* Form card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="border-l-4 border-[#B71C1C] pl-4 mb-6">
          <h2 className="text-xl font-bold text-gray-800">New Complaint</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Fill in the details below. You will receive a ticket ID on submission.
          </p>
        </div>
        <ComplaintForm />
      </div>
    </div>
  )
}
