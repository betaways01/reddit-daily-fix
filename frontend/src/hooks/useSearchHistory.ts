import { useState, useEffect, useCallback } from "react"

const STORAGE_KEY = "reddit_daily_fix_search_history"
const MAX_ITEMS = 5

interface LocalSearchEntry {
  query: string
  timestamp: number
}

export function useSearchHistory() {
  const [history, setHistory] = useState<LocalSearchEntry[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? (JSON.parse(stored) as LocalSearchEntry[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // localStorage may be full or unavailable
    }
  }, [history])

  const addToHistory = useCallback((query: string) => {
    setHistory((prev) => {
      const filtered = prev.filter((entry) => entry.query !== query)
      const updated = [{ query, timestamp: Date.now() }, ...filtered].slice(0, MAX_ITEMS)
      return updated
    })
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore
    }
  }, [])

  const removeFromHistory = useCallback((query: string) => {
    setHistory((prev) => prev.filter((entry) => entry.query !== query))
  }, [])

  return {
    history,
    addToHistory,
    clearHistory,
    removeFromHistory,
  }
}
