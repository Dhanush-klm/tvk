import type { ComplaintStatus } from '@/lib/api/types'

const CONFIG: Record<ComplaintStatus, { label: string; className: string }> = {
  submitted:   { label: 'Submitted',    className: 'bg-gray-100 text-gray-700' },
  assigned:    { label: 'Assigned',     className: 'bg-yellow-100 text-yellow-800' },
  in_progress: { label: 'In Progress',  className: 'bg-blue-100 text-blue-800' },
  escalated:   { label: 'Escalated',    className: 'bg-orange-100 text-orange-800' },
  urgent:      { label: 'Urgent',       className: 'bg-red-100 text-red-700' },
  resolved:    { label: 'Resolved',     className: 'bg-green-100 text-green-800' },
  closed:      { label: 'Closed',       className: 'bg-gray-200 text-gray-600' },
}

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const { label, className } = CONFIG[status] ?? CONFIG.submitted
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}>
      {label}
    </span>
  )
}
