import { ExternalLink, ArrowUp, Clock, User, MessageSquare, Copy, Check, Bookmark, Share2, FileDown } from "lucide-react"
import { useState, useCallback, useEffect } from "react"
import type { Solution } from "../types/index.js"
import { useAuth } from "../context/AuthContext.js"
import { savedApi } from "../services/api.js"

interface SolutionCardProps {
  solution: Solution
  index: number
  problemQuery?: string
}

function formatUpvotes(n: number): string {
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K"
  }
  return n.toLocaleString()
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Yesterday"
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  })
}

function truncateText(text: string, maxLength: number = 350): string {
  if (text.length <= maxLength) return text
  const truncated = text.substring(0, maxLength)
  const lastSpace = truncated.lastIndexOf(" ")
  return (lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated) + "..."
}

export default function SolutionCard({ solution, index, problemQuery = "" }: SolutionCardProps) {
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const { isAuthenticated, getAccessToken } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      const token = getAccessToken()
      if (token) {
        savedApi.check(token, solution.threadUrl).then(setSaved).catch(() => {})
      }
    }
  }, [isAuthenticated, getAccessToken, solution.threadUrl])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(solution.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API might not be available
    }
  }, [solution.text])

  const handleSave = useCallback(async () => {
    const token = getAccessToken()
    if (!token) return

    setSaving(true)
    try {
      if (saved) {
        await savedApi.unsave(token, solution.threadUrl)
        setSaved(false)
      } else {
        await savedApi.save(token, solution as unknown as Record<string, unknown>, problemQuery)
        setSaved(true)
      }
    } catch {
      // Silently fail
    } finally {
      setSaving(false)
    }
  }, [saved, getAccessToken, solution])

  const handleShare = useCallback(async () => {
    const shareData = {
      title: solution.threadTitle,
      text: `Solution from r/${solution.subreddit} (${formatUpvotes(solution.upvotes)} upvotes):\n\n${truncateText(solution.text, 150)}`,
      url: solution.threadUrl,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n\n${shareData.url}`)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // User cancelled or API unavailable
    }
  }, [solution])

  const handleExport = useCallback(() => {
    const markdown = [
      `# Solution from r/${solution.subreddit}`,
      "",
      `**Upvotes:** ${formatUpvotes(solution.upvotes)} | **Author:** u/${solution.author} | **Date:** ${formatDate(solution.date)}`,
      "",
      `> ${solution.text.replace(/\n/g, "\n> ")}`,
      "",
      `**Thread:** [${solution.threadTitle}](${solution.threadUrl})`,
      "",
      "---",
    ].join("\n")

    const blob = new Blob([markdown], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reddit-fix-${solution.subreddit}-${solution.threadUrl.split("/").pop() || "solution"}.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [solution])

  return (
    <article
      className="card-glass stagger-item group"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
            r/{solution.subreddit}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-600">#{index + 1}</span>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
          <ArrowUp className="w-4 h-4" />
          {formatUpvotes(solution.upvotes)}
        </div>
      </div>

      <h4 className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400 line-clamp-1">
        From: &ldquo;{solution.threadTitle}&rdquo;
      </h4>

      <div className="mb-4">
        <div className="relative">
          <MessageSquare className="absolute top-0.5 left-0 w-4 h-4 text-gray-300 dark:text-gray-600" />
          <p className="pl-6 text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-line text-[15px]">
            {truncateText(solution.text)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-xs text-gray-400 dark:text-gray-500 mb-4">
        <span className="inline-flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" />
          u/{solution.author}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {formatDate(solution.date)}
        </span>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
        <a
          href={solution.threadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors hover:underline"
        >
          <ExternalLink className="w-4 h-4" />
          Read Full Thread on Reddit
        </a>

        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button
              onClick={handleSave}
              disabled={saving}
              className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors min-h-[32px] ${
                saved
                  ? "text-yellow-500 hover:text-yellow-600"
                  : "text-gray-400 hover:text-yellow-500 dark:text-gray-500 dark:hover:text-yellow-400"
              }`}
              aria-label={saved ? "Unsave solution" : "Save solution"}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
              {saved ? "Saved" : "Save"}
            </button>
          )}

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-brand-500 dark:text-gray-500 dark:hover:text-brand-400 transition-colors min-h-[32px]"
            aria-label="Share solution"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors min-h-[32px]"
            aria-label="Export as Markdown"
          >
            <FileDown className="w-4 h-4" />
            Export
          </button>

          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors min-h-[32px]"
            aria-label="Copy solution text"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-green-500">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
