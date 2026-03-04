import type { Filter } from '../types'

interface Props {
  filter: Filter
  onChange: (filter: Filter) => void
}

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
]

export default function FilterBar({ filter, onChange }: Props) {
  return (
    <div className="flex gap-1">
      {filters.map(f => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            filter === f.value
              ? 'bg-violet-100 text-violet-700'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
