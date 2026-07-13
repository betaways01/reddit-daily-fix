import Database from "better-sqlite3"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { mkdirSync } from "node:fs"
import type { SearchHistoryEntry, SavedSolution, UserProfile } from "../types/index.js"

const __dirname = dirname(fileURLToPath(import.meta.url))

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (db) return db

  const dbPath = process.env.DATABASE_PATH || join(__dirname, "..", "..", "data", "reddit_daily_fix.db")
  const dir = dirname(dbPath)
  mkdirSync(dir, { recursive: true })

  db = new Database(dbPath)
  db.pragma("journal_mode = WAL")
  db.pragma("foreign_keys = ON")

  db.exec(`
    CREATE TABLE IF NOT EXISTS search_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      query TEXT NOT NULL,
      subreddits TEXT NOT NULL,
      result_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT,
      avatar_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login TEXT
    )
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS saved_solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      solution_data TEXT NOT NULL,
      problem_query TEXT NOT NULL,
      saved_at TEXT NOT NULL DEFAULT (datetime('now')),
      validated_at TEXT
    )
  `)

  // Migration for databases created before the validated_at column existed
  try {
    db.exec(`ALTER TABLE saved_solutions ADD COLUMN validated_at TEXT`)
  } catch {
    // Column already exists
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  db.exec(`CREATE INDEX IF NOT EXISTS idx_search_history_query ON search_history(query)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_search_history_created_at ON search_history(created_at DESC)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_saved_solutions_user ON saved_solutions(user_id, saved_at DESC)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token)`)

  return db
}

// ─── Search History ────────────────────────────────────

export function addSearchHistory(query: string, subreddits: string[], resultCount: number): SearchHistoryEntry {
  const database = getDb()
  const result = database.prepare(
    "INSERT INTO search_history (query, subreddits, result_count) VALUES (?, ?, ?)"
  ).run(query, JSON.stringify(subreddits), resultCount)

  return {
    id: result.lastInsertRowid as number,
    query,
    subreddits,
    resultCount,
    createdAt: new Date().toISOString(),
  }
}

export function getRecentSearches(limit: number = 10): SearchHistoryEntry[] {
  const database = getDb()
  const rows = database.prepare(
    "SELECT * FROM search_history ORDER BY created_at DESC LIMIT ?"
  ).all(limit) as Array<{
    id: number; query: string; subreddits: string; result_count: number; created_at: string
  }>

  return rows.map((row) => ({
    id: row.id,
    query: row.query,
    subreddits: JSON.parse(row.subreddits) as string[],
    resultCount: row.result_count,
    createdAt: row.created_at,
  }))
}

export function clearSearchHistory(): void {
  getDb().exec("DELETE FROM search_history")
}

export function getPopularQueries(limit: number = 10): Array<{ query: string; count: number }> {
  return getDb().prepare(
    "SELECT query, COUNT(*) as count FROM search_history GROUP BY query ORDER BY count DESC LIMIT ?"
  ).all(limit) as Array<{ query: string; count: number }>
}

// ─── Users ─────────────────────────────────────────────

export function createUser(id: string, email: string, username: string, passwordHash: string): UserProfile {
  getDb().prepare(
    "INSERT INTO users (id, email, username, password_hash, display_name) VALUES (?, ?, ?, ?, ?)"
  ).run(id, email, username, passwordHash, username)

  return { id, email, username, displayName: username, createdAt: new Date().toISOString() }
}

export function getUserByEmail(email: string): (UserProfile & { passwordHash: string }) | null {
  const row = getDb().prepare(
    "SELECT id, email, username, password_hash, display_name, avatar_url, created_at, last_login FROM users WHERE email = ?"
  ).get(email) as {
    id: string; email: string; username: string; password_hash: string
    display_name?: string; avatar_url?: string; created_at: string; last_login?: string
  } | undefined

  if (!row) return null

  return {
    id: row.id,
    email: row.email,
    username: row.username,
    displayName: row.display_name || row.username,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    lastLogin: row.last_login,
    passwordHash: row.password_hash,
  }
}

export function getUserById(id: string): UserProfile | null {
  const row = getDb().prepare(
    "SELECT id, email, username, display_name, avatar_url, created_at, last_login FROM users WHERE id = ?"
  ).get(id) as {
    id: string; email: string; username: string; display_name?: string
    avatar_url?: string; created_at: string; last_login?: string
  } | undefined

  if (!row) return null

  return {
    id: row.id,
    email: row.email,
    username: row.username,
    displayName: row.display_name || row.username,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    lastLogin: row.last_login,
  }
}

export function updateLastLogin(userId: string): void {
  getDb().prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(userId)
}

// ─── Refresh Tokens ────────────────────────────────────

export function storeRefreshToken(userId: string, token: string, expiresAt: string): void {
  getDb().prepare(
    "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)"
  ).run(userId, token, expiresAt)
}

export function getRefreshToken(token: string): { userId: string; expiresAt: string } | null {
  const row = getDb().prepare(
    "SELECT user_id, expires_at FROM refresh_tokens WHERE token = ?"
  ).get(token) as { user_id: string; expires_at: string } | undefined

  if (!row) return null
  return { userId: row.user_id, expiresAt: row.expires_at }
}

export function deleteRefreshToken(token: string): void {
  getDb().prepare("DELETE FROM refresh_tokens WHERE token = ?").run(token)
}

export function deleteAllRefreshTokensForUser(userId: string): void {
  getDb().prepare("DELETE FROM refresh_tokens WHERE user_id = ?").run(userId)
}

// ─── Saved Solutions ───────────────────────────────────

export function saveSolution(userId: string, solutionData: Record<string, unknown>, problemQuery: string): SavedSolution {
  const json = JSON.stringify(solutionData)
  const result = getDb().prepare(
    "INSERT INTO saved_solutions (user_id, solution_data, problem_query) VALUES (?, ?, ?)"
  ).run(userId, json, problemQuery)

  return {
    id: result.lastInsertRowid as number,
    userId,
    solutionData: solutionData as unknown as SavedSolution["solutionData"],
    problemQuery,
    savedAt: new Date().toISOString(),
  }
}

export function unsaveSolution(userId: string, solutionThreadUrl: string): void {
  const database = getDb()
  const saved = database.prepare(
    "SELECT id, solution_data FROM saved_solutions WHERE user_id = ? ORDER BY saved_at DESC"
  ).all(userId) as Array<{ id: number; solution_data: string }>

  for (const row of saved) {
    try {
      const data = JSON.parse(row.solution_data)
      if (data.threadUrl === solutionThreadUrl) {
        database.prepare("DELETE FROM saved_solutions WHERE id = ?").run(row.id)
        return
      }
    } catch { continue }
  }
}

export function getSavedSolutions(userId: string): SavedSolution[] {
  const rows = getDb().prepare(
    "SELECT id, user_id, solution_data, problem_query, saved_at FROM saved_solutions WHERE user_id = ? ORDER BY saved_at DESC"
  ).all(userId) as Array<{
    id: number; user_id: string; solution_data: string; problem_query: string; saved_at: string
  }>

  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    solutionData: JSON.parse(row.solution_data) as unknown as SavedSolution["solutionData"],
    problemQuery: row.problem_query,
    savedAt: row.saved_at,
  }))
}

export function isSolutionSaved(userId: string, threadUrl: string): boolean {
  const saved = getSavedSolutions(userId)
  return saved.some((s) => s.solutionData.threadUrl === threadUrl)
}

/** Saved solutions not re-checked against Reddit since `cutoffIso` (or never checked). */
export function getStaleSavedSolutions(userId: string, cutoffIso: string, limit: number = 20): Array<{ id: number; sourceId?: string }> {
  const rows = getDb().prepare(
    "SELECT id, solution_data FROM saved_solutions WHERE user_id = ? AND (validated_at IS NULL OR validated_at < ?) LIMIT ?"
  ).all(userId, cutoffIso, limit) as Array<{ id: number; solution_data: string }>

  return rows.map((row) => {
    try {
      const data = JSON.parse(row.solution_data) as { sourceId?: string }
      return { id: row.id, sourceId: data.sourceId }
    } catch {
      return { id: row.id }
    }
  })
}

export function markSavedSolutionValidated(id: number): void {
  getDb().prepare("UPDATE saved_solutions SET validated_at = datetime('now') WHERE id = ?").run(id)
}

export function deleteSavedSolutionById(id: number): void {
  getDb().prepare("DELETE FROM saved_solutions WHERE id = ?").run(id)
}

export function getSavedSolutionCount(userId: string): number {
  const row = getDb().prepare(
    "SELECT COUNT(*) as count FROM saved_solutions WHERE user_id = ?"
  ).get(userId) as { count: number }

  return row?.count || 0
}

// ─── Cleanup ───────────────────────────────────────────

process.on("exit", () => {
  if (db) db.close()
})
