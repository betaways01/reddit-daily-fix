import { AlertCircle, Search, Lightbulb, ArrowLeft, FlaskConical } from "lucide-react"
import type { Solution } from "../types/index.js"
import SolutionCard from "./SolutionCard.js"

interface ResultsListProps {
  solutions: Solution[]
  loading: boolean
  problem: string
  error: string | null
  onRetry: () => void
  demo?: boolean
}

function LoadingSkeleton() {
  return (
    <div className="max-w-2xl mx-auto mt-8 space-y-4 page-enter">
      <div className="skeleton h-8 w-64 rounded-lg" />
      <div className="skeleton h-4 w-48 rounded-lg" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900/80"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="flex gap-2 mb-3">
            <div className="skeleton h-6 w-24 rounded-full" />
            <div className="skeleton h-6 w-16 rounded-full" />
          </div>
          <div className="skeleton h-4 w-3/4 mb-3 rounded-lg" />
          <div className="space-y-2 mb-4">
            <div className="skeleton h-4 w-full rounded-lg" />
            <div className="skeleton h-4 w-5/6 rounded-lg" />
            <div className="skeleton h-4 w-2/3 rounded-lg" />
          </div>
          <div className="flex gap-5">
            <div className="skeleton h-4 w-20 rounded-lg" />
            <div className="skeleton h-4 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ResultsList({
  solutions,
  loading,
  problem,
  error,
  onRetry,
  demo = false,
}: ResultsListProps) {
  if (loading) {
    return <LoadingSkeleton />
  }

  if (error) {
    return (
      <div className="page-enter max-w-2xl mx-auto mt-12">
        <div className="card border-red-200 bg-red-50 dark:border-red-800/50 dark:bg-red-900/20 text-center py-12">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-900/30 mb-4">
            <AlertCircle className="w-8 h-8 text-red-500 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
            Something went wrong
          </h3>
          <p className="text-red-600 dark:text-red-400/80 mb-6">{error}</p>
          <button onClick={onRetry} className="btn-primary">
            <ArrowLeft className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!loading && solutions.length === 0 && problem) {
    return (
      <div className="page-enter max-w-2xl mx-auto mt-12">
        <div className="card text-center py-12">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800 mb-4">
            <Search className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No solutions found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Couldn&apos;t find solutions for &ldquo;{problem}&rdquo;. Try different
            keywords or a more specific description.
          </p>
          <button onClick={onRetry} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            Back to search
          </button>
        </div>
      </div>
    )
  }

  if (solutions.length === 0) return null

  return (
    <div className="page-enter max-w-2xl mx-auto mt-8">
      {demo && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700/60 dark:bg-amber-900/20">
          <FlaskConical className="w-5 h-5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Sample data — not from Reddit
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-400/90">
              The Reddit API is not configured, so these are locally generated example
              results. Configure API credentials to see real community solutions.
            </p>
          </div>
        </div>
      )}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Solutions for:{" "}
          <span className="text-gradient">&ldquo;{problem}&rdquo;</span>
        </h2>
        <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
          {demo ? (
            <>Showing <strong>{solutions.length}</strong> sample solution{solutions.length !== 1 ? "s" : ""} (demo mode)</>
          ) : (
            <>Found <strong>{solutions.length}</strong> community-tested solution{solutions.length !== 1 ? "s" : ""} from Reddit</>
          )}
        </p>
      </div>

      <div className="space-y-5">
        {solutions.map((solution, idx) => (
          <SolutionCard key={`${solution.threadUrl}-${idx}`} solution={solution} index={idx} problemQuery={problem} />
        ))}
      </div>
    </div>
  )
}
