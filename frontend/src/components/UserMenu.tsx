import { useState, useRef, useEffect } from "react"
import { User, LogOut, BookmarkCheck, ChevronDown } from "lucide-react"
import { useAuth } from "../context/AuthContext.js"

interface UserMenuProps {
  onOpenLogin: () => void
  onViewSaved: () => void
}

export default function UserMenu({ onOpenLogin, onViewSaved }: UserMenuProps) {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  if (isLoading) {
    return (
      <div className="fixed top-4 right-20 z-50">
        <div className="skeleton h-11 w-11 rounded-full" />
      </div>
    )
  }

  return (
    <div ref={menuRef} className="fixed top-4 right-20 z-50">
      {isAuthenticated && user ? (
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 rounded-full border border-gray-200 bg-white/80 backdrop-blur-lg px-3 py-2 shadow-lg transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800/80"
            aria-label="User menu"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
              {user.displayName.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:inline">
              {user.displayName}
            </span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-2 w-56 animate-slide-up">
              <div className="card-glass p-2">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 mb-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{user.displayName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>

                <button
                  onClick={() => { setIsOpen(false); onViewSaved() }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  Saved Solutions
                </button>

                <button
                  onClick={() => { logout(); setIsOpen(false) }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={onOpenLogin}
          className="flex items-center gap-2 rounded-full border border-gray-200 bg-white/80 backdrop-blur-lg px-4 py-2.5 shadow-lg transition-all hover:shadow-xl dark:border-gray-700 dark:bg-gray-800/80"
        >
          <User className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Sign In</span>
        </button>
      )}
    </div>
  )
}
