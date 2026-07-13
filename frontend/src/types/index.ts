export interface Solution {
  text: string
  upvotes: number
  subreddit: string
  threadUrl: string
  threadTitle: string
  date: string
  score: number
  sourceId?: string
}

export interface SearchResponse {
  success: boolean
  problem: string
  subreddits: string[]
  solutions: Solution[]
  count: number
  demo?: boolean
}

export interface SubredditSuggestion {
  name: string
  description: string
}

export interface SuggestSubredditsResponse {
  subreddits: string[]
  suggestions: SubredditSuggestion[]
}

export interface SearchHistoryEntry {
  id: number
  query: string
  subreddits: string[]
  resultCount: number
  createdAt: string
}

export interface ApiError {
  error: string
  code?: string
  retryAfter?: number
}

export type SearchStep =
  | "idle"
  | "searching"
  | "suggesting-subreddits"
  | "selecting-subreddits"
  | "fetching-results"
  | "results"
  | "error"

export interface User {
  id: string
  email: string
  username: string
  displayName: string
  avatarUrl?: string
  createdAt: string
  lastLogin?: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface AuthResponse {
  success: boolean
  user: User
  accessToken: string
  refreshToken: string
}

export interface SavedSolution {
  id: number
  userId: string
  solutionData: Solution
  problemQuery: string
  savedAt: string
}
