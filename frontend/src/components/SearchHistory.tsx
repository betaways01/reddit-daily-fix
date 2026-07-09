import { Clock, Trash2, Search, X } from "lucide-react"

interface SearchHistoryProps {
  history: Array<{ query: string; timestamp: number }>
  onSelect: (query: string) => void
  onClear: () => void
  onRemove: (query: string) => void
}

function formatTimestamp(ts: number): string {
  const diff = Date.now() - ts
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

export default function SearchHistory({
  history,
  onSelect,
  onClear,
  onRemove,
}: SearchHistoryProps) {
  if (history.length === 0) return null

  return (
    <div className="page-enter max-w-2xl mx-auto mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          <Clock className="w-4 h-4" />
          Recent Searches
        </h3>
        <button
          onClick={onClear}
          className="btn-ghost text-xs"
          aria-label="Clear search history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {history.map((entry) => (
          <div key={entry.query + entry.timestamp} className="group relative">
            <button
              onClick={() => onSelect(entry.query)}
              className="tag tag-inactive cursor-pointer min-h-[40px]"
              aria-label={`Search again for: ${entry.query}`}
            >
              <Search className="w-3.5 h-3.5" />
              {entry.query}
              <span className="text-xs opacity-50 ml-1">
                {formatTimestamp(entry.timestamp)}
              </span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRemove(entry.query)
              }}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
              aria-label={`Remove ${entry.query} from history`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
