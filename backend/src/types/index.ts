export interface Solution {
  text: string
  upvotes: number
  subreddit: string
  threadUrl: string
  threadTitle: string
  date: string
  score: number
  /** Reddit fullname (t1_xxx comment / t3_xxx post) — lets us re-check the source still exists */
  sourceId?: string
}

export interface SearchRequest {
  problem: string
  subreddits?: string[]
  filters?: SearchFilters
}

export interface SearchFilters {
  minUpvotes?: number
  maxAgeDays?: number
  sortBy?: "relevance" | "upvotes" | "date"
  maxResults?: number
}

export interface SearchResponse {
  success: boolean
  problem: string
  subreddits: string[]
  solutions: Solution[]
  count: number
  aiEnhanced: boolean
  /** True when results are locally generated sample data, not Reddit content */
  demo: boolean
}

export interface SuggestSubredditsResponse {
  subreddits: string[]
}

export interface SubredditSuggestion {
  name: string
  description: string
}

export interface ApiError {
  error: string
  code?: string
  retryAfter?: number
}

export interface SearchHistoryEntry {
  id: number
  query: string
  subreddits: string[]
  resultCount: number
  createdAt: string
}

export interface UserProfile {
  id: string
  email: string
  username: string
  displayName: string
  avatarUrl?: string
  createdAt: string
  lastLogin?: string
}

export interface SavedSolution {
  id: number
  userId: string
  solutionData: Solution
  problemQuery: string
  savedAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}
