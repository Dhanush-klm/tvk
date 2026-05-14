export const dynamic = 'force-dynamic'

import { ComplaintsFilters } from '@/components/complaints/ComplaintsFilters'
import { ComplaintCard } from '@/components/complaints/ComplaintCard'
import { listComplaints } from '@/lib/services/complaints'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ComplaintStatus, Department, Priority } from '@/lib/api/types'

interface Props {
  searchParams: Promise<{
    status?: string
    department?: string
    ward?: string
    priority?: string
    search?: string
    page?: string
  }>
}

export default async function ComplaintsPage({ searchParams }: Props) {
  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? '1', 10))

  const { complaints, total, page_size } = await listComplaints({
    status: params.status as ComplaintStatus | undefined,
    department: params.department as Department | undefined,
    ward: params.ward,
    priority: params.priority as Priority | undefined,
    search: params.search,
    page,
  })

  const totalPages = Math.ceil(total / page_size)

  function buildPageUrl(p: number) {
    const sp = new URLSearchParams()
    if (params.status)     sp.set('status', params.status)
    if (params.department) sp.set('department', params.department)
    if (params.ward)       sp.set('ward', params.ward)
    if (params.priority)   sp.set('priority', params.priority)
    if (params.search)     sp.set('search', params.search)
    sp.set('page', String(p))
    return `/portal/complaints?${sp.toString()}`
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Complaints</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total.toLocaleString()} total</p>
        </div>
      </div>

      {/* Filters */}
      <ComplaintsFilters
        status={params.status}
        department={params.department}
        ward={params.ward}
        priority={params.priority}
        search={params.search}
      />

      {/* List */}
      {complaints.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
          <p className="text-sm text-gray-400">No complaints match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {complaints.map((c) => (
            <ComplaintCard key={c.id} complaint={c} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          {page > 1 ? (
            <Link href={buildPageUrl(page - 1)} className="p-2 rounded-md border border-gray-200 hover:bg-gray-50 transition-colors">
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </Link>
          ) : (
            <span className="p-2 rounded-md border border-gray-100 opacity-40 cursor-not-allowed">
              <ChevronLeft className="w-4 h-4 text-gray-400" />
            </span>
          )}

          <span className="text-sm text-gray-600 px-2">
            Page {page} of {totalPages}
          </span>

          {page < totalPages ? (
            <Link href={buildPageUrl(page + 1)} className="p-2 rounded-md border border-gray-200 hover:bg-gray-50 transition-colors">
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </Link>
          ) : (
            <span className="p-2 rounded-md border border-gray-100 opacity-40 cursor-not-allowed">
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </span>
          )}
        </div>
      )}
    </div>
  )
}
