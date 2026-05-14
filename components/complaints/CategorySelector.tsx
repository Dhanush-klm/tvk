'use client'

import type { Department } from '@/lib/api/types'

const CATEGORIES: Record<Department, { label: string; subcategories: string[] }> = {
  health: {
    label: 'Health',
    subcategories: [
      'Government hospital issues',
      'PHC staffing shortages',
      'Ambulance delays',
      'Dengue / fogging request',
      'Water contamination',
      'Medical camp request',
    ],
  },
  eb: {
    label: 'EB (Electricity Board)',
    subcategories: [
      'Power cuts',
      'Broken street lights',
      'Transformer issues',
      'Loose wires',
      'Voltage fluctuations',
    ],
  },
  pwd: {
    label: 'PWD – Buildings & Roads',
    subcategories: [
      'Damaged roads',
      'Waterlogging',
      'Government building repairs',
      'Drainage issues',
      'Unsafe structures',
    ],
  },
  metro: {
    label: 'Metro',
    subcategories: [
      'Traffic diversions',
      'Construction nuisance',
      'Dust / noise complaints',
      'Access issues',
      'Pedestrian safety',
    ],
  },
  corporation: {
    label: 'Corporation',
    subcategories: [
      'Garbage collection',
      'Sewage overflow',
      'Stray dogs',
      'Mosquito issues',
      'Park maintenance',
      'Encroachments',
    ],
  },
}

interface Props {
  department: Department | ''
  category: string
  onDepartmentChange: (dept: Department) => void
  onCategoryChange: (cat: string) => void
}

export function CategorySelector({ department, category, onDepartmentChange, onCategoryChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Department <span className="text-red-600">*</span>
        </label>
        <select
          value={department}
          onChange={(e) => {
            onDepartmentChange(e.target.value as Department)
            onCategoryChange('')
          }}
          className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C]"
          required
        >
          <option value="">Select department</option>
          {(Object.keys(CATEGORIES) as Department[]).map((dept) => (
            <option key={dept} value={dept}>
              {CATEGORIES[dept].label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category <span className="text-red-600">*</span>
        </label>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C] disabled:bg-gray-100"
          required
          disabled={!department}
        >
          <option value="">Select category</option>
          {department &&
            CATEGORIES[department].subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
        </select>
      </div>
    </div>
  )
}
