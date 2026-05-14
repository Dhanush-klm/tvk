import { ComplaintForm } from '@/components/complaints/ComplaintForm'
import { FileText, MapPin, Clock } from 'lucide-react'

export default function HomePage() {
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

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { icon: FileText, label: 'Complaints Received', value: '1,240+' },
          { icon: Clock, label: 'Avg. Resolution', value: '5 days' },
          { icon: MapPin, label: 'Wards Covered', value: '10' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
            <Icon className="w-5 h-5 text-[#B71C1C] mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-800">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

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
