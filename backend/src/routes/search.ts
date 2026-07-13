import { Router, type Request, type Response, type NextFunction } from "express"
import { z } from "zod"
import { getSolutions } from "../services/redditService.js"
import { findSubreddits, getSubredditDescription } from "../services/subredditMatcher.js"
import { addSearchHistory, getRecentSearches, clearSearchHistory } from "../services/databaseService.js"
import { AppError } from "../middleware/errorHandler.js"
import type { SearchResponse, SuggestSubredditsResponse } from "../types/index.js"

const router = Router()

const searchSchema = z.object({
  problem: z.string().min(1, "Problem description is required").max(200, "Problem description must be 200 characters or less"),
  subreddits: z.array(z.string().min(1)).max(10).optional(),
  filters: z.object({
    minUpvotes: z.number().int().min(0).max(100000).optional(),
    maxAgeDays: z.number().int().min(1).max(365).optional(),
    sortBy: z.enum(["relevance", "upvotes", "date"]).optional(),
    maxResults: z.number().int().min(1).max(20).optional(),
  }).optional(),
})

const suggestSchema = z.object({
  problem: z.string().min(1, "Problem description is required").max(200),
})

router.post("/search", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parseResult = searchSchema.safeParse(req.body)
    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]
      throw new AppError(firstError?.message || "Invalid input", 400, "VALIDATION_ERROR")
    }

    const { problem, subreddits, filters } = parseResult.data

    console.log(`🔍 Search request: "${problem}"` + (filters ? ` with filters: ${JSON.stringify(filters)}` : ""))

    const result = await getSolutions(problem, subreddits, filters)

    try {
      addSearchHistory(problem, result.subreddits, result.solutions.length)
    } catch {
      // Non-critical — search still works without history
    }

    const response: SearchResponse = {
      success: true,
      problem,
      subreddits: result.subreddits,
      solutions: result.solutions,
      count: result.solutions.length,
      aiEnhanced: result.aiEnhanced,
      demo: result.demo,
    }

    res.json(response)
  } catch (err) {
    next(err)
  }
})

router.post("/suggest-subreddits", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parseResult = suggestSchema.safeParse(req.body)
    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0]
      throw new AppError(firstError?.message || "Invalid input", 400, "VALIDATION_ERROR")
    }

    const { problem } = parseResult.data
    const { getAiEnhancedSubreddits } = await import("../services/aiMatcher.js")

    const result = await getAiEnhancedSubreddits(problem)
    const suggestedSubs = result.subreddits
    const { getSubredditDescription } = await import("../services/subredditMatcher.js")
    const { findSubreddits: keywordFind } = await import("../services/subredditMatcher.js")
    const fallback = keywordFind(problem)

    const withDescriptions = suggestedSubs.map((name) => ({
      name,
      description: getSubredditDescription(name),
    }))

    const response: SuggestSubredditsResponse & {
      suggestions: typeof withDescriptions
      source: string
    } = {
      subreddits: suggestedSubs,
      suggestions: withDescriptions,
      source: result.source,
    }

    res.json(response)
  } catch (err) {
    next(err)
  }
})

router.get("/history", (_req: Request, res: Response, next: NextFunction) => {
  try {
    const history = getRecentSearches(10)
    res.json({ success: true, history })
  } catch (err) {
    next(err)
  }
})

router.delete("/history", (_req: Request, res: Response, next: NextFunction) => {
  try {
    clearSearchHistory()
    res.json({ success: true, message: "Search history cleared" })
  } catch (err) {
    next(err)
  }
})

router.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

export default router
