import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"

export interface SearchFilters {
  minUpvotes?: number
  maxAgeDays?: number
  sortBy?: "relevance" | "upvotes" | "date"
  maxResults?: number
}

interface FilterPanelProps {
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
}

const SORT_OPTIONS = [
  { value: "relevance" as const, label: "Relevance" },
  { value: "upvotes" as const, label: "Most Upvoted" },
  { value: "date" as const, label: "Most Recent" },
]

const AGE_OPTIONS = [
  { value: 7, label: "Past week" },
  { value: 30, label: "Past month" },
  { value: 90, label: "Past 3 months" },
  { value: 180, label: "Past 6 months" },
  { value: 365, label: "Past year" },
]

export default function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false)

  const hasActiveFilters = filters.minUpvotes || filters.maxAgeDays || (filters.sortBy && filters.sortBy !== "relevance")

  const update = (partial: Partial<SearchFilters>) => {
    onChange({ ...filters, ...partial })
  }

  const clearAll = () => {
    onChange({})
  }

  return (
    <div className="max-w-2xl mx-auto mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`btn-ghost text-sm gap-2 ${hasActiveFilters ? "text-brand-600 dark:text-brand-400 font-semibold" : ""}`}
      >
        <SlidersHorizontal className="w-4 h-4" />
        Filters
        {hasActiveFilters && (
          <span className="inline-flex items-center justify-center h-5 min-w-5 px-1 text-xs font-bold bg-brand-500 text-white rounded-full">
            {(filters.minUpvotes ? 1 : 0) + (filters.maxAgeDays ? 1 : 0) + (filters.sortBy && filters.sortBy !== "relevance" ? 1 : 0)}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="animate-slide-up mt-2 card-glass p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Search Filters</h4>
            {hasActiveFilters && (
              <button onClick={clearAll} className="text-xs text-red-500 hover:underline">Clear all</button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                Minimum Upvotes
              </label>
              <div className="flex gap-2">
                {[0, 50, 100, 500, 1000].map((v) => (
                  <button
                    key={v}
                    onClick={() => update({ minUpvotes: v || undefined })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      (filters.minUpvotes || 0) === v
                        ? "bg-brand-500 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {v === 0 ? "Any" : `${v}+`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                Time Range
              </label>
              <div className="flex gap-2">
                {AGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => update({ maxAgeDays: filters.maxAgeDays === opt.value ? undefined : opt.value })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      filters.maxAgeDays === opt.value
                        ? "bg-brand-500 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                Sort By
              </label>
              <div className="flex gap-2">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => update({ sortBy: opt.value })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      (filters.sortBy || "relevance") === opt.value
                        ? "bg-brand-500 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
