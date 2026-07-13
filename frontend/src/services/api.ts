import axios from "axios"
import type {
  SearchResponse,
  SuggestSubredditsResponse,
  SearchHistoryEntry,
  User,
  AuthResponse,
  SavedSolution,
} from "../types/index.js"

// In production the frontend is served by the backend itself, so the API is
// same-origin ("" base). In dev, Vite runs separately and talks to :5001.
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "" : "http://localhost:5001")

const client = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      (error.code === "ECONNABORTED"
        ? "Request timed out. Please try again."
        : !error.response
          ? "Connection error. Please check your internet connection."
          : error.message)
    return Promise.reject(new Error(message))
  },
)

const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` })

// ─── Search ─────────────────────────────────────────────

export async function searchProblem(problem: string, subreddits?: string[], filters?: Record<string, unknown>): Promise<SearchResponse> {
  const { data } = await client.post<SearchResponse>("/api/search", { problem, subreddits, filters })
  return data
}

export async function suggestSubreddits(problem: string): Promise<SuggestSubredditsResponse> {
  const { data } = await client.post<SuggestSubredditsResponse>("/api/suggest-subreddits", { problem })
  return data
}

export async function getSearchHistory(): Promise<SearchHistoryEntry[]> {
  const { data } = await client.get<{ success: boolean; history: SearchHistoryEntry[] }>("/api/history")
  return data.history
}

export async function clearSearchHistory(): Promise<void> {
  await client.delete("/api/history")
}

export async function healthCheck(): Promise<boolean> {
  try {
    const { data } = await client.get("/api/health")
    return data.status === "healthy"
  } catch { return false }
}

// ─── Auth ───────────────────────────────────────────────

export const authApi = {
  async register(email: string, username: string, password: string): Promise<AuthResponse> {
    const { data } = await client.post<AuthResponse>("/api/auth/register", { email, username, password })
    return data
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await client.post<AuthResponse>("/api/auth/login", { email, password })
    return data
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const { data } = await client.post("/api/auth/refresh", { refreshToken })
    return data
  },

  async logout(accessToken: string): Promise<void> {
    await client.post("/api/auth/logout", {}, { headers: authHeader(accessToken) })
  },

  async getProfile(accessToken: string): Promise<User> {
    const { data } = await client.get<{ success: boolean; user: User }>("/api/auth/profile", {
      headers: authHeader(accessToken),
    })
    return data.user
  },
}

// ─── Saved Solutions ────────────────────────────────────

export const savedApi = {
  async save(accessToken: string, solution: Record<string, unknown>, problem: string): Promise<void> {
    await client.post("/api/saved", { solution, problem }, { headers: authHeader(accessToken) })
  },

  async unsave(accessToken: string, threadUrl: string): Promise<void> {
    await client.delete("/api/saved", {
      headers: authHeader(accessToken),
      data: { threadUrl },
    })
  },

  async list(accessToken: string): Promise<SavedSolution[]> {
    const { data } = await client.get<{ success: boolean; saved: SavedSolution[] }>("/api/saved", {
      headers: authHeader(accessToken),
    })
    return data.saved
  },

  async check(accessToken: string, threadUrl: string): Promise<boolean> {
    const { data } = await client.get<{ success: boolean; saved: boolean }>("/api/saved/check", {
      headers: authHeader(accessToken),
      params: { threadUrl },
    })
    return data.saved
  },
}

export default client
