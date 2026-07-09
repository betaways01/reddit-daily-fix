import { Check, Plus, ArrowRight, Loader2 } from "lucide-react"
import type { SubredditSuggestion } from "../types/index.js"

interface SubredditSelectorProps {
  suggestions: SubredditSuggestion[]
  selected: string[]
  onToggle: (subreddit: string) => void
  onContinue: () => void
  loading: boolean
}

export default function SubredditSelector({
  suggestions,
  selected,
  onToggle,
  onContinue,
  loading,
}: SubredditSelectorProps) {
  if (suggestions.length === 0) return null

  return (
    <div className="page-enter w-full max-w-2xl mx-auto mt-8">
      <div className="card-glass">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Matching Communities
          </h3>
          <span className="text-sm font-medium text-gray-400 dark:text-gray-500">
            {selected.length} of {suggestions.length} selected
          </span>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
          These subreddits match your problem best. Tap to add or remove.
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {suggestions.map((sub) => {
            const isSelected = selected.includes(sub.name)
            return (
              <button
                key={sub.name}
                onClick={() => onToggle(sub.name)}
                disabled={loading}
                className={`tag cursor-pointer select-none min-h-[44px] transition-all duration-200 ${
                  isSelected
                    ? "tag-active hover:bg-brand-600"
                    : "tag-inactive"
                }`}
                title={sub.description}
                aria-pressed={isSelected}
              >
                {isSelected ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                r/{sub.name}
              </button>
            )
          })}
        </div>

        <div className="space-y-2 mb-6">
          {suggestions.map((sub) => (
            <div
              key={sub.name}
              className="flex items-start gap-3 rounded-lg p-2 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
            >
              <span className="font-semibold text-brand-600 dark:text-brand-400 min-w-[110px]">
                r/{sub.name}
              </span>
              <span className="text-gray-500 dark:text-gray-400">
                {sub.description}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={onContinue}
          disabled={selected.length === 0 || loading}
          className="btn-primary w-full min-h-[48px] group"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Retrieving solutions...
            </>
          ) : (
            <>
              Search {selected.length} subreddit{selected.length > 1 ? "s" : ""}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
