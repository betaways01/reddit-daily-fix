import { useState, type FormEvent, type KeyboardEvent } from "react"
import { Search, Loader2, Wand2 } from "lucide-react"

interface SearchBoxProps {
  onSearch: (problem: string) => void
  loading: boolean
  onInputChange?: (value: string) => void
}

export default function SearchBox({ onSearch, loading, onInputChange }: SearchBoxProps) {
  const [input, setInput] = useState("")
  const [isFocused, setIsFocused] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (trimmed && !loading) {
      onSearch(trimmed)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleChange = (value: string) => {
    setInput(value)
    onInputChange?.(value)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto page-enter">
      <div
        className={`relative flex items-center gap-3 rounded-2xl border-2 p-2 transition-all duration-300 ${
          isFocused
            ? "border-brand-500 shadow-2xl shadow-brand-200/30 bg-white dark:border-brand-400 dark:shadow-brand-900/50 dark:bg-gray-800/90"
            : "border-gray-200 bg-white/80 backdrop-blur-sm shadow-lg dark:border-gray-700 dark:bg-gray-800/60"
        }`}
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
          <input
            type="text"
            value={input}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="What daily challenge are you facing?"
            maxLength={200}
            disabled={loading}
            aria-label="Describe your problem"
            className="w-full bg-transparent py-3 pl-12 pr-12 text-lg text-gray-900 placeholder-gray-400 outline-none transition-colors dark:text-gray-100 dark:placeholder-gray-500 disabled:opacity-50"
          />
          {input.length > 0 && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400 dark:text-gray-500">
              {input.length}/200
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={loading ? "Searching..." : "Search for solutions"}
          className="btn-primary px-8 py-3 min-w-[140px] min-h-[48px] text-base"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              Find Solutions
            </>
          )}
        </button>
      </div>
    </form>
  )
}
