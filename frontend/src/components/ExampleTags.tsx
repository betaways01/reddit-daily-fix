import { Hash } from "lucide-react"

interface ExampleTagsProps {
  onSelect: (tag: string) => void
}

const EXAMPLE_TAGS = [
  { label: "anxiety", emoji: "🧠" },
  { label: "motivation", emoji: "🔥" },
  { label: "fitness", emoji: "💪" },
  { label: "sleep", emoji: "😴" },
  { label: "budgeting", emoji: "💰" },
  { label: "productivity", emoji: "⚡" },
  { label: "learning", emoji: "📚" },
  { label: "procrastination", emoji: "⏰" },
  { label: "confidence", emoji: "🦁" },
  { label: "relationships", emoji: "💝" },
]

export default function ExampleTags({ onSelect }: ExampleTagsProps) {
  return (
    <div className="page-enter max-w-2xl mx-auto mt-6">
      <p className="text-sm text-gray-400 dark:text-gray-500 mb-3 flex items-center gap-1.5">
        <Hash className="w-4 h-4" />
        Try searching for:
      </p>
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_TAGS.map((tag) => (
          <button
            key={tag.label}
            onClick={() => onSelect(tag.label)}
            className="tag tag-inactive cursor-pointer min-h-[44px] select-none"
            aria-label={`Search for ${tag.label}`}
          >
            <span className="text-base">{tag.emoji}</span>
            {tag.label}
          </button>
        ))}
      </div>
    </div>
  )
}
