import { useState, useCallback } from "react"
import { MessageCircle, Sparkles } from "lucide-react"
import { ThemeProvider, useTheme } from "./context/ThemeContext.js"
import { AuthProvider } from "./context/AuthContext.js"
import ThemeToggle from "./components/ThemeToggle.js"
import UserMenu from "./components/UserMenu.js"
import LoginModal from "./components/LoginModal.js"
import SearchBox from "./components/SearchBox.js"
import SubredditSelector from "./components/SubredditSelector.js"
import ResultsList from "./components/ResultsList.js"
import SearchHistory from "./components/SearchHistory.js"
import ExampleTags from "./components/ExampleTags.js"
import FilterPanel, { type SearchFilters } from "./components/FilterPanel.js"
import ErrorMessage from "./components/ErrorMessage.js"
import SavedSolutionsList from "./components/SavedSolutionsList.js"
import { searchProblem, suggestSubreddits } from "./services/api.js"
import { useSearchHistory } from "./hooks/useSearchHistory.js"
import type { Solution, SearchStep, SubredditSuggestion } from "./types/index.js"

function AppContent() {
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [isDemo, setIsDemo] = useState(false)
  const [loading, setLoading] = useState(false)
  const [problem, setProblem] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [toastError, setToastError] = useState<string | null>(null)
  const [step, setStep] = useState<SearchStep>("idle")
  const [suggestions, setSuggestions] = useState<SubredditSuggestion[]>([])
  const [selectedSubreddits, setSelectedSubreddits] = useState<string[]>([])
  const [showLogin, setShowLogin] = useState(false)
  const [showSaved, setShowSaved] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({})
  const { history, addToHistory, clearHistory, removeFromHistory } = useSearchHistory()
  const { isDark } = useTheme()

  const handleSearch = useCallback(
    async (problemText: string) => {
      setStep("searching")
      setLoading(true)
      setProblem(problemText)
      setSolutions([])
      setError(null)
      setToastError(null)

      try {
        const suggestionResult = await suggestSubreddits(problemText)
        setSuggestions(suggestionResult.suggestions)
        setSelectedSubreddits(suggestionResult.subreddits)
        setStep("selecting-subreddits")

        const searchResult = await searchProblem(problemText, suggestionResult.subreddits,
          Object.keys(filters).length > 0 ? filters as Record<string, unknown> : undefined,
        )
        setSolutions(searchResult.solutions)
        setIsDemo(Boolean(searchResult.demo))
        setStep("results")
        addToHistory(problemText)
      } catch (err) {
        const message = err instanceof Error ? err.message : "An unexpected error occurred"
        setError(message)
        setToastError(message)
        setStep("error")
      } finally {
        setLoading(false)
      }
    },
    [addToHistory, filters],
  )

  const handleContinueWithSubreddits = useCallback(async () => {
    setStep("fetching-results")
    setLoading(true)
    setError(null)
    setToastError(null)

    try {
      const result = await searchProblem(problem, selectedSubreddits,
        Object.keys(filters).length > 0 ? filters as Record<string, unknown> : undefined,
      )
      setSolutions(result.solutions)
      setIsDemo(Boolean(result.demo))
      setStep("results")
      addToHistory(problem)
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred"
      setError(message)
      setToastError(message)
      setStep("error")
    } finally {
      setLoading(false)
    }
  }, [problem, selectedSubreddits, addToHistory, filters])

  const handleToggleSubreddit = useCallback((subreddit: string) => {
    setSelectedSubreddits((prev) =>
      prev.includes(subreddit) ? prev.filter((s) => s !== subreddit) : [...prev, subreddit],
    )
  }, [])

  const handleRetry = useCallback(() => {
    setSolutions([])
    setIsDemo(false)
    setSuggestions([])
    setSelectedSubreddits([])
    setError(null)
    setStep("idle")
  }, [])

  const handleDismissError = useCallback(() => setToastError(null), [])

  const handleHistorySelect = useCallback(
    (query: string) => { handleSearch(query) },
    [handleSearch],
  )

  const handleTagSelect = useCallback(
    (tag: string) => { handleSearch(tag) },
    [handleSearch],
  )

  const handleInputChange = useCallback((value: string) => {
    if (step === "idle") setProblem(value)
  }, [step])

  const showSubredditSelector =
    step === "selecting-subreddits" || (step === "fetching-results" && suggestions.length > 0)

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-white transition-colors duration-500 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="absolute inset-0 bg-dot-pattern pointer-events-none" />

      <ThemeToggle />
      <UserMenu onOpenLogin={() => setShowLogin(true)} onViewSaved={() => setShowSaved(true)} />
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />

      <div className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="text-center mb-10 page-enter">
          <div className="inline-flex items-center justify-center gap-3 mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-orange-500 shadow-xl shadow-brand-200/50 transition-transform duration-300 hover:scale-105 dark:shadow-brand-900/50">
              {isDark ? (
                <Sparkles className="h-8 w-8 text-white" />
              ) : (
                <MessageCircle className="h-8 w-8 text-white" fill="currentColor" />
              )}
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-3 tracking-tight dark:text-white">
            Reddit<span className="text-gradient">DailyFix</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-500 max-w-lg mx-auto dark:text-gray-400">
            Solve your daily challenges with community-tested solutions from Reddit
          </p>
        </header>

        <SearchBox onSearch={handleSearch} loading={loading} onInputChange={handleInputChange} />
        <FilterPanel filters={filters} onChange={setFilters} />

        {showSaved ? (
          <SavedSolutionsList onClose={() => setShowSaved(false)} />
        ) : (
          <>        
        {step === "idle" && <ExampleTags onSelect={handleTagSelect} />}
        {step === "idle" && (
          <SearchHistory history={history} onSelect={handleHistorySelect} onClear={clearHistory} onRemove={removeFromHistory} />
        )}

        {showSubredditSelector && (
          <SubredditSelector
            suggestions={suggestions}
            selected={selectedSubreddits}
            onToggle={handleToggleSubreddit}
            onContinue={handleContinueWithSubreddits}
            loading={loading}
          />
        )}

        {(solutions.length > 0 || loading || error) && step !== "idle" && (
          <ResultsList solutions={solutions} loading={loading} problem={problem} error={error} onRetry={handleRetry} demo={isDemo} />
        )}

          </>
        )}

        <footer className="mt-20 text-center">
          <div className="card-glass inline-block">
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Powered by the Reddit community. Every solution links back to its original thread on Reddit.
            </p>
          </div>
        </footer>

        {toastError && <ErrorMessage message={toastError} onDismiss={handleDismissError} />}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}
