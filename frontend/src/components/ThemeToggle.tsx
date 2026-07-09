import { Sun, Moon } from "lucide-react"
import { useTheme } from "../context/ThemeContext.js"

export default function ThemeToggle() {
  const { isDark, toggle } = useTheme()

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="fixed top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white/80 backdrop-blur-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105 dark:border-gray-700 dark:bg-gray-800/80"
    >
      {isDark ? (
        <Sun className="h-5 w-5 text-yellow-500 transition-transform duration-500 rotate-0" />
      ) : (
        <Moon className="h-5 w-5 text-gray-600 transition-transform duration-500 rotate-0" />
      )}
    </button>
  )
}
