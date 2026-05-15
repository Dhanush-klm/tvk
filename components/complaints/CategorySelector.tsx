'use client'

import { useTranslations } from 'next-intl'
import type { Department } from '@/lib/api/types'

const CATEGORIES: Record<Department, { subcategories: { key: string; value: string }[] }> = {
  health: {
    subcategories: [
      { key: 'governmentHospitalIssues', value: 'Government hospital issues' },
      { key: 'phcStaffingShortages',     value: 'PHC staffing shortages' },
      { key: 'ambulanceDelays',          value: 'Ambulance delays' },
      { key: 'dengueFogging',            value: 'Dengue / fogging request' },
      { key: 'waterContamination',       value: 'Water contamination' },
      { key: 'medicalCamp',              value: 'Medical camp request' },
    ],
  },
  eb: {
    subcategories: [
      { key: 'powerCuts',           value: 'Power cuts' },
      { key: 'brokenStreetLights',  value: 'Broken street lights' },
      { key: 'transformerIssues',   value: 'Transformer issues' },
      { key: 'looseWires',          value: 'Loose wires' },
      { key: 'voltageFluctuations', value: 'Voltage fluctuations' },
    ],
  },
  pwd: {
    subcategories: [
      { key: 'damagedRoads',      value: 'Damaged roads' },
      { key: 'waterlogging',      value: 'Waterlogging' },
      { key: 'buildingRepairs',   value: 'Government building repairs' },
      { key: 'drainage',          value: 'Drainage issues' },
      { key: 'unsafeStructures',  value: 'Unsafe structures' },
    ],
  },
  metro: {
    subcategories: [
      { key: 'trafficDiversions',    value: 'Traffic diversions' },
      { key: 'constructionNuisance', value: 'Construction nuisance' },
      { key: 'dustNoise',            value: 'Dust / noise complaints' },
      { key: 'accessIssues',         value: 'Access issues' },
      { key: 'pedestrianSafety',     value: 'Pedestrian safety' },
    ],
  },
  corporation: {
    subcategories: [
      { key: 'garbageCollection', value: 'Garbage collection' },
      { key: 'sewageOverflow',    value: 'Sewage overflow' },
      { key: 'strayDogs',        value: 'Stray dogs' },
      { key: 'mosquitoIssues',   value: 'Mosquito issues' },
      { key: 'parkMaintenance',  value: 'Park maintenance' },
      { key: 'encroachments',    value: 'Encroachments' },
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
  const tDept = useTranslations('departments')
  const tCat  = useTranslations('categories')

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {tDept('label')} <span className="text-red-600">*</span>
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
          <option value="">{tDept('placeholder')}</option>
          {(Object.keys(CATEGORIES) as Department[]).map((dept) => (
            <option key={dept} value={dept}>
              {tDept(dept as Parameters<typeof tDept>[0])}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {tCat('label')} <span className="text-red-600">*</span>
        </label>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B71C1C] disabled:bg-gray-100"
          required
          disabled={!department}
        >
          <option value="">{tCat('placeholder')}</option>
          {department &&
            CATEGORIES[department].subcategories.map(({ key, value }) => (
              <option key={key} value={value}>
                {tCat(`${department}.${key}` as Parameters<typeof tCat>[0])}
              </option>
            ))}
        </select>
      </div>
    </div>
  )
}
