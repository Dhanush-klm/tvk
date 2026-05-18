'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { useState, useTransition } from 'react'
import { AREA_EN_VALUES } from '@/lib/constants/areas'

const STATUSES = [
  { value: '', label: 'All Status' },
  { value: 'received', label: 'Received' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'escalated', label: 'Escalated' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

const DEPARTMENTS = [
  { value: '', label: 'All Departments' },
  { value: 'health', label: 'Health' },
  { value: 'eb', label: 'EB' },
  { value: 'pwd', label: 'PWD' },
  { value: 'metro', label: 'Metro' },
  { value: 'corporation', label: 'Corporation' },
]

const PRIORITIES = [
  { value: '', label: 'All Priority' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const AREA_OPTIONS = ['', ...Object.values(AREA_EN_VALUES)]

interface Props {
  status?: string
  department?: string
  ward?: string
  priority?: string
  search?: string
}

export function ComplaintsFilters({ status = '', department = '', ward = '', priority = '', search = '' }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [searchVal, setSearchVal] = useState(search)
  const [, startTransition] = useTransition()

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    updateParam('search', searchVal.trim())
  }

  const hasFilters = status || department || ward || priority || search

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search ticket ID, title, or name…"
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-[#B71C1C] text-white text-sm font-medium rounded-md hover:bg-[#7F1212] transition-colors"
        >
          Search
        </button>
      </form>

      {/* Filter dropdowns */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select
          value={status}
          onChange={(e) => updateParam('status', e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
        >
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>

        <select
          value={department}
          onChange={(e) => updateParam('department', e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
        >
          {DEPARTMENTS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>

        <select
          value={priority}
          onChange={(e) => updateParam('priority', e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
        >
          {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>

        <select
          value={ward}
          onChange={(e) => updateParam('ward', e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
        >
          {AREA_OPTIONS.map((a) => <option key={a} value={a}>{a || 'All Areas'}</option>)}
        </select>
      </div>

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={() => {
            setSearchVal('')
            startTransition(() => router.push(pathname))
          }}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600 transition-colors"
        >
          <X className="w-3.5 h-3.5" /> Clear all filters
        </button>
      )}
    </div>
  )
}
