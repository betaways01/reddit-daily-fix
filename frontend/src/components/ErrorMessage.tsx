import { AlertTriangle, X } from "lucide-react"
import { useEffect } from "react"

interface ErrorMessageProps {
  message: string
  onDismiss: () => void
}

export default function ErrorMessage({ message, onDismiss }: ErrorMessageProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[calc(100%-2rem)] animate-slide-up">
      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 shadow-2xl backdrop-blur-lg dark:border-red-800/50 dark:bg-red-900/30">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50 flex-shrink-0">
          <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400" />
        </div>
        <p className="flex-1 text-sm text-red-700 dark:text-red-300 pt-1">{message}</p>
        <button
          onClick={onDismiss}
          className="text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors flex-shrink-0 mt-1"
          aria-label="Dismiss error"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
