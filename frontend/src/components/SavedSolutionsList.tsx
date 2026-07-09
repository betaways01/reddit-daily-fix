import { useEffect, useState } from "react"
import { BookmarkCheck, ExternalLink, ArrowLeft } from "lucide-react"
import { useAuth } from "../context/AuthContext.js"
import { savedApi } from "../services/api.js"
import type { SavedSolution } from "../types/index.js"

interface SavedSolutionsListProps {
  onClose: () => void
}

export default function SavedSolutionsList({ onClose }: SavedSolutionsListProps) {
  const { getAccessToken } = useAuth()
  const [saved, setSaved] = useState<SavedSolution[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getAccessToken()
    if (token) {
      savedApi.list(token).then(setSaved).catch(() => {}).finally(() => setLoading(false))
    }
  }, [getAccessToken])

  return (
    <div className="animate-fade-in max-w-2xl mx-auto mt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <BookmarkCheck className="w-6 h-6 text-yellow-500" />
          Saved Solutions
        </h2>
        <button onClick={onClose} className="btn-ghost text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="skeleton h-6 w-24 rounded-full mb-3" />
              <div className="skeleton h-4 w-full mb-2" />
              <div className="skeleton h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="card text-center py-12">
          <BookmarkCheck className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-2">No saved solutions yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Click the bookmark icon on any solution card to save it here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {saved.map((item) => (
            <div key={item.id} className="card stagger-item">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                  r/{item.solutionData.subreddit}
                </span>
                <span className="text-xs text-gray-400">{new Date(item.savedAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-3">
                {item.solutionData.text}
              </p>
              <a
                href={item.solutionData.threadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-brand-500 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Thread
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
