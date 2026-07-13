import Snoowrap from "snoowrap"
import { config } from "../config.js"
import { findSubreddits } from "./subredditMatcher.js"
import { getAiEnhancedSubreddits } from "./aiMatcher.js"
import { getCachedResults, setCachedResults } from "./cacheService.js"
import type { Solution, SearchFilters } from "../types/index.js"

let reddit: Snoowrap | null = null

function getRedditClient(): Snoowrap {
  if (reddit) return reddit
  reddit = new Snoowrap({
    userAgent: config.reddit.userAgent,
    clientId: config.reddit.clientId,
    clientSecret: config.reddit.clientSecret,
    username: config.reddit.username,
    password: config.reddit.password,
  })
  return reddit
}

function isRedditConfigured(): boolean {
  return Boolean(config.reddit.clientId && config.reddit.clientSecret)
}

function extractKeywords(problem: string): string[] {
  return problem.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length >= 3)
}

function calculateRelevanceScore(comment: { body: string; score: number }, keywords: string[]): number {
  const bodyLower = comment.body.toLowerCase()
  const keywordMatches = keywords.filter((kw) => bodyLower.includes(kw)).length
  const upvoteWeight = Math.log10(Math.max(comment.score, 1)) * 2
  const keywordWeight = keywordMatches * 3
  return upvoteWeight + keywordWeight
}

async function fetchSubredditSolutions(
  subreddit: string,
  keywords: string[],
  limit: number = 10,
): Promise<Solution[]> {
  const client = getRedditClient()
  const solutions: Solution[] = []

  try {
    const sub = client.getSubreddit(subreddit)
    const posts = await sub.getNew({ limit })

    for (const post of posts) {
      try {
        const postText = (post.title + " " + post.selftext).toLowerCase()
        const matchingKeywords = keywords.filter((kw) => postText.includes(kw))
        if (matchingKeywords.length === 0) continue

        const comments = await (post as { expandReplies(opts: { limit: number; depth: number }): Promise<unknown> }).expandReplies({ limit: 5, depth: 1 })
        if (!comments || !Array.isArray(comments)) continue

        for (const rawComment of comments) {
          const comment = rawComment as { body?: string; score: number; name?: string; created_utc: number }
          if (!comment?.body || comment.body === "[deleted]" || comment.body === "[removed]") continue
          if (comment.score < config.solution.minUpvotes || comment.body.length < config.solution.minLength) continue

          solutions.push({
            text: comment.body,
            upvotes: comment.score,
            subreddit,
            threadUrl: `https://reddit.com${post.permalink}`,
            threadTitle: post.title,
            date: new Date(comment.created_utc * 1000).toISOString(),
            score: calculateRelevanceScore({ body: comment.body, score: comment.score }, keywords),
            sourceId: comment.name,
          })
        }

        if (post.selftext.length >= config.solution.minLength && post.score >= config.solution.minUpvotes) {
          const hasExistingPost = solutions.some((s) => s.threadUrl === `https://reddit.com${post.permalink}`)
          if (!hasExistingPost) {
            solutions.push({
              text: post.selftext,
              upvotes: post.score,
              subreddit,
              threadUrl: `https://reddit.com${post.permalink}`,
              threadTitle: post.title,
              date: new Date(post.created_utc * 1000).toISOString(),
              score: calculateRelevanceScore({ body: post.selftext, score: post.score }, keywords),
              sourceId: (post as unknown as { name?: string }).name,
            })
          }
        }
      } catch (postError) {
        console.warn(`⚠️  Error processing post in r/${subreddit}:`, (postError as Error).message)
        continue
      }
    }
  } catch (subError) {
    console.warn(`⚠️  Could not fetch from r/${subreddit}:`, (subError as Error).message)
  }

  return solutions
}

export async function getSolutions(
  problem: string,
  subreddits?: string[],
  filters?: SearchFilters,
): Promise<{ solutions: Solution[]; subreddits: string[]; aiEnhanced: boolean; demo: boolean }> {
  let selectedSubreddits = subreddits?.length ? subreddits : findSubreddits(problem)
  let aiEnhanced = false

  if (!subreddits?.length) {
    const aiResult = await getAiEnhancedSubreddits(problem)
    if (aiResult.source === "ai") {
      selectedSubreddits = aiResult.subreddits
      aiEnhanced = true
    }
  }

  const keywords = extractKeywords(problem)

  if (!isRedditConfigured()) {
    console.log("ℹ️  Reddit API not configured – returning sample (demo) results, clearly flagged as such")
    const demos = generateDemoResults(problem, selectedSubreddits)
    return {
      solutions: applyFilters(demos, filters || {}),
      subreddits: selectedSubreddits,
      aiEnhanced,
      demo: true,
    }
  }

  const cached = await getCachedResults(problem, selectedSubreddits)
  if (cached) {
    console.log(`✅ Cache hit for: "${problem}" — returning ${cached.length} cached results`)
    return {
      solutions: applyFilters(cached, filters || {}),
      subreddits: selectedSubreddits,
      aiEnhanced,
      demo: false,
    }
  }

  console.log(`🔍 Fetching from Reddit for: "${problem}" across r/${selectedSubreddits.join(", r/")}`)

  const allSolutions: Solution[] = []
  for (const sub of selectedSubreddits) {
    const subSolutions = await fetchSubredditSolutions(sub, keywords)
    allSolutions.push(...subSolutions)
  }

  const deduped = deduplicateSolutions(allSolutions)
  const filtered = applyFilters(deduped, filters || {})
  const sorted = filtered.sort((a, b) => sortSolutions(a, b, filters?.sortBy))
  const limited = sorted.slice(0, filters?.maxResults || config.solution.maxResults)

  await setCachedResults(problem, selectedSubreddits, limited)
  return { solutions: limited, subreddits: selectedSubreddits, aiEnhanced, demo: false }
}

/**
 * Checks whether a saved piece of Reddit content still exists and has not been
 * deleted or removed. Returns false when the source is gone (so the copy must be
 * purged), true when it is still live, and null when we cannot tell (not
 * configured, transient error) — callers should keep the copy in that case and
 * retry later.
 */
export async function isContentStillAvailable(sourceId: string | undefined): Promise<boolean | null> {
  if (!sourceId || !isRedditConfigured()) return null
  const client = getRedditClient()
  const id = sourceId.replace(/^t[13]_/, "")

  try {
    if (sourceId.startsWith("t1_")) {
      const comment = await (client.getComment(id) as unknown as {
        fetch(): Promise<{ body?: string; author?: { name?: string } }>
      }).fetch()
      if (!comment) return false
      if (comment.body === "[deleted]" || comment.body === "[removed]") return false
      if (!comment.author?.name || comment.author.name === "[deleted]") return false
      return true
    }

    const post = await (client.getSubmission(id) as unknown as {
      fetch(): Promise<{ selftext?: string; removed_by_category?: string | null; author?: { name?: string } }>
    }).fetch()
    if (!post) return false
    if (post.removed_by_category) return false
    if (post.selftext === "[deleted]" || post.selftext === "[removed]") return false
    if (!post.author?.name || post.author.name === "[deleted]") return false
    return true
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode
    if (status === 404) return false
    return null
  }
}

function deduplicateSolutions(solutions: Solution[]): Solution[] {
  const seen = new Set<string>()
  return solutions.filter((s) => {
    const key = s.text.substring(0, 100)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function applyFilters(solutions: Solution[], filters: SearchFilters): Solution[] {
  let result = [...solutions]
  if (filters.minUpvotes) result = result.filter((s) => s.upvotes >= filters.minUpvotes!)
  if (filters.maxAgeDays) {
    const cutoff = Date.now() - filters.maxAgeDays * 86400000
    result = result.filter((s) => new Date(s.date).getTime() >= cutoff)
  }
  return result
}

function sortSolutions(a: Solution, b: Solution, sortBy?: string): number {
  switch (sortBy) {
    case "upvotes": return b.upvotes - a.upvotes
    case "date": return new Date(b.date).getTime() - new Date(a.date).getTime()
    default: return b.score - a.score
  }
}

// Sample results shown ONLY when the Reddit API is not configured. They are
// locally authored placeholder text — NOT Reddit content — and are flagged with
// demo: true so the UI labels them as sample data. Links point to the real
// subreddit landing page, never to a fabricated thread.
function generateDemoResults(problem: string, subreddits: string[]): Solution[] {
  const now = Date.now()
  const day = (d: number) => new Date(now - d * 86400000).toISOString()
  const subUrl = (sub: string) => `https://reddit.com/r/${sub}/`

  const samples: Array<{ text: string; upvotes: number; sub: string; title: string; days: number; score: number }> = [
    {
      text: `Start small and build consistency. Instead of trying to solve "${problem}" all at once, break it down into tiny daily actions. Even 5 minutes a day compounds into remarkable progress over weeks and months.`,
      upvotes: 2340, sub: subreddits[0] || "selfimprovement",
      title: "Sample result — start small and stay consistent", days: 3, score: 15.4,
    },
    {
      text: `The two-minute rule changed everything for me: if something takes less than two minutes, do it immediately. Applied to "${problem}", start with just two minutes of focused effort daily.`,
      upvotes: 1820, sub: subreddits[1] || "productivity",
      title: "Sample result — the two-minute rule", days: 7, score: 14.8,
    },
    {
      text: `Track everything. What gets measured gets managed. A simple spreadsheet tracking daily progress with "${problem}" reveals clear patterns within weeks.`,
      upvotes: 1560, sub: subreddits[2] || "DecidingToBeBetter",
      title: "Sample result — track your progress", days: 14, score: 13.2,
    },
    {
      text: `Community accountability is a common breakthrough: posting weekly updates about a "${problem}" journey in a relevant community keeps you honest and encouraged.`,
      upvotes: 1340, sub: subreddits[0] || "selfimprovement",
      title: "Sample result — community accountability", days: 5, score: 12.6,
    },
    {
      text: `Change your environment, not your willpower. Remove triggers related to "${problem}" from your surroundings and replace them with positive cues — make the right choice the easy choice.`,
      upvotes: 1190, sub: subreddits[1] || "GetDisciplined",
      title: "Sample result — environment design over willpower", days: 10, score: 11.9,
    },
    {
      text: `Pair "${problem}" work with something you enjoy — a favorite podcast or playlist reserved for this challenge. Your brain starts associating the activity with pleasure.`,
      upvotes: 980, sub: subreddits[3] || "GetMotivated",
      title: "Sample result — temptation bundling", days: 8, score: 11.2,
    },
    {
      text: `Reframe "${problem}" as a skill to develop rather than a problem to solve. This removes the pressure of finding a permanent fix and focuses on continuous improvement.`,
      upvotes: 870, sub: subreddits[2] || "DecidingToBeBetter",
      title: "Sample result — treat it as a skill", days: 12, score: 10.5,
    },
    {
      text: `Set a 30-day challenge specifically for "${problem}" and commit publicly. The defined timeline creates urgency and daily check-ins build momentum.`,
      upvotes: 760, sub: subreddits[4] || "productivity",
      title: "Sample result — the 30-day challenge", days: 6, score: 9.8,
    },
  ]

  return samples
    .map((s) => ({
      text: s.text,
      upvotes: s.upvotes,
      subreddit: s.sub,
      threadUrl: subUrl(s.sub),
      threadTitle: s.title,
      date: day(s.days),
      score: s.score,
    }))
    .slice(0, config.solution.maxResults)
}
