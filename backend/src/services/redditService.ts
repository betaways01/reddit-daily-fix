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
          const comment = rawComment as { body?: string; score: number; author?: { name: string }; created_utc: number }
          if (!comment?.body || comment.body === "[deleted]" || comment.body === "[removed]") continue
          if (comment.score < config.solution.minUpvotes || comment.body.length < config.solution.minLength) continue

          solutions.push({
            text: comment.body,
            upvotes: comment.score,
            subreddit,
            threadUrl: `https://reddit.com${post.permalink}`,
            threadTitle: post.title,
            author: comment.author?.name || "Anonymous",
            date: new Date(comment.created_utc * 1000).toISOString(),
            score: calculateRelevanceScore({ body: comment.body, score: comment.score }, keywords),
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
              author: post.author?.name || "Anonymous",
              date: new Date(post.created_utc * 1000).toISOString(),
              score: calculateRelevanceScore({ body: post.selftext, score: post.score }, keywords),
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
): Promise<{ solutions: Solution[]; subreddits: string[]; aiEnhanced: boolean }> {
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
    console.log("ℹ️  Reddit API not configured – returning demo results")
    const demos = generateDemoResults(problem, selectedSubreddits)
    return {
      solutions: applyFilters(demos, filters || {}),
      subreddits: selectedSubreddits,
      aiEnhanced,
    }
  }

  const cached = await getCachedResults(problem, selectedSubreddits)
  if (cached) {
    console.log(`✅ Cache hit for: "${problem}" — returning ${cached.length} cached results`)
    return {
      solutions: applyFilters(cached, filters || {}),
      subreddits: selectedSubreddits,
      aiEnhanced,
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
  return { solutions: limited, subreddits: selectedSubreddits, aiEnhanced }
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

function generateDemoResults(problem: string, subreddits: string[]): Solution[] {
  const now = Date.now()
  const day = (d: number) => new Date(now - d * 86400000).toISOString()

  return [
    {
      text: `Start small and build consistency. Instead of trying to solve "${problem}" all at once, break it down into tiny daily actions. Even 5 minutes a day compounds into remarkable progress over weeks and months. The key is showing up every day, no matter how small the effort.`,
      upvotes: 2340, subreddit: subreddits[0] || "selfimprovement",
      threadUrl: "https://reddit.com/r/selfimprovement/comments/example1",
      threadTitle: `How I finally overcame my struggle with ${problem}`,
      author: "ProgressWarrior", date: day(3), score: 15.4,
    },
    {
      text: `The two-minute rule changed everything for me: if something takes less than two minutes, do it immediately. This prevents small tasks from piling up and creates momentum. Applied to "${problem}", start with just two minutes of focused effort daily.`,
      upvotes: 1820, subreddit: subreddits[1] || "productivity",
      threadUrl: "https://reddit.com/r/productivity/comments/example2",
      threadTitle: `The 2-minute rule approach to tackling ${problem}`,
      author: "AtomicHabitsFan", date: day(7), score: 14.8,
    },
    {
      text: `Track everything. What gets measured gets managed. I started a simple spreadsheet tracking my daily progress with "${problem}" and within 3 weeks I could see clear patterns. Awareness alone improved my situation by 40%.`,
      upvotes: 1560, subreddit: subreddits[2] || "DecidingToBeBetter",
      threadUrl: "https://reddit.com/r/DecidingToBeBetter/comments/example3",
      threadTitle: `Tracking method that helped me beat ${problem}`,
      author: "DataDrivenLife", date: day(14), score: 13.2,
    },
    {
      text: `Community accountability was my breakthrough. I posted weekly updates about my "${problem}" journey in a relevant subreddit. The encouragement and shared experiences from strangers made all the difference.`,
      upvotes: 1340, subreddit: subreddits[0] || "selfimprovement",
      threadUrl: "https://reddit.com/r/selfimprovement/comments/example4",
      threadTitle: `How community accountability solved my ${problem} struggles`,
      author: "TogetherStrong", date: day(5), score: 12.6,
    },
    {
      text: `Change your environment, not your willpower. I removed all triggers related to "${problem}" from my surroundings and replaced them with positive cues. Willpower is a limited resource — design your environment to make the right choice the easy choice.`,
      upvotes: 1190, subreddit: subreddits[1] || "GetDisciplined",
      threadUrl: "https://reddit.com/r/GetDisciplined/comments/example5",
      threadTitle: `Environment design > willpower for ${problem}`,
      author: "EnvironmentEngineer", date: day(10), score: 11.9,
    },
    {
      text: `I found that pairing "${problem}" work with something I enjoy was transformative. Listen to your favorite podcast or playlist only while working on this challenge. Your brain starts associating the activity with pleasure.`,
      upvotes: 980, subreddit: subreddits[3] || "GetMotivated",
      threadUrl: "https://reddit.com/r/GetMotivated/comments/example6",
      threadTitle: `Temptation bundling trick for ${problem}`,
      author: "DopamineHacker", date: day(8), score: 11.2,
    },
    {
      text: `Reframe "${problem}" as a skill to develop rather than a problem to solve. This mindset shift removes the pressure of finding a permanent fix and instead focuses on continuous improvement. Every small win is practice.`,
      upvotes: 870, subreddit: subreddits[2] || "DecidingToBeBetter",
      threadUrl: "https://reddit.com/r/DecidingToBeBetter/comments/example7",
      threadTitle: `Skill-based mindset for overcoming ${problem}`,
      author: "GrowthMindset", date: day(12), score: 10.5,
    },
    {
      text: `The most practical thing that worked: set a 30-day challenge specifically for "${problem}". Commit publicly. The defined timeline creates urgency and the daily check-ins build unstoppable momentum. By day 21 it had become automatic.`,
      upvotes: 760, subreddit: subreddits[4] || "productivity",
      threadUrl: "https://reddit.com/r/productivity/comments/example8",
      threadTitle: `30-day challenge method for ${problem}`,
      author: "HabitBuilder", date: day(6), score: 9.8,
    },
  ].slice(0, config.solution.maxResults)
}
