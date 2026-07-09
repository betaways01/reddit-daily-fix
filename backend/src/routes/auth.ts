import { Router, type Response } from "express"
import { z } from "zod"
import { createRequire } from "node:module"
const nodeCrypto = createRequire(import.meta.url)("crypto") as typeof import("crypto")
import { hashPassword, verifyPassword, signAccessToken, signRefreshToken, verifyRefreshToken } from "../services/authService.js"
import {
  createUser, getUserByEmail, getUserById, updateLastLogin,
  storeRefreshToken, getRefreshToken, deleteRefreshToken, deleteAllRefreshTokensForUser,
  saveSolution, unsaveSolution, getSavedSolutions, isSolutionSaved,
} from "../services/databaseService.js"
import { authenticate, type AuthenticatedRequest } from "../middleware/auth.js"
import { AppError } from "../middleware/errorHandler.js"

const router = Router()

const registerSchema = z.object({
  email: z.string().email("Invalid email address").max(255),
  username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be at most 30 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
})

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

// ─── Register ──────────────────────────────────────────

router.post("/auth/register", async (req: AuthenticatedRequest, res: Response) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0]?.message || "Invalid input", 400, "VALIDATION_ERROR")
  }

  const { email, username, password } = parsed.data

  const existing = getUserByEmail(email)
  if (existing) {
    throw new AppError("An account with this email already exists", 409, "EMAIL_EXISTS")
  }

  const id = nodeCrypto.randomUUID()
  const passwordHash = hashPassword(password)
  const user = createUser(id, email, username, passwordHash)

  const accessToken = await signAccessToken({ sub: user.id, email: user.email })
  const refreshToken = await signRefreshToken({ sub: user.id, email: user.email })
  storeRefreshToken(user.id, refreshToken, new Date(Date.now() + 7 * 86400000).toISOString())

  res.status(201).json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  })
})

// ─── Login ─────────────────────────────────────────────

router.post("/auth/login", async (req: AuthenticatedRequest, res: Response) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0]?.message || "Invalid input", 400, "VALIDATION_ERROR")
  }

  const { email, password } = parsed.data
  const user = getUserByEmail(email)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS")
  }

  updateLastLogin(user.id)

  const accessToken = await signAccessToken({ sub: user.id, email: user.email })
  const refreshToken = await signRefreshToken({ sub: user.id, email: user.email })
  storeRefreshToken(user.id, refreshToken, new Date(Date.now() + 7 * 86400000).toISOString())

  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
    },
    accessToken,
    refreshToken,
  })
})

// ─── Refresh Token ─────────────────────────────────────

router.post("/auth/refresh", async (req: AuthenticatedRequest, res: Response) => {
  const { refreshToken } = req.body
  if (!refreshToken) {
    throw new AppError("Refresh token is required", 400, "MISSING_TOKEN")
  }

  const stored = getRefreshToken(refreshToken)
  if (!stored) {
    throw new AppError("Invalid refresh token", 401, "INVALID_TOKEN")
  }

  const payload = await verifyRefreshToken(refreshToken)
  deleteRefreshToken(refreshToken)

  const user = getUserById(payload.sub)
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND")
  }

  const newAccessToken = await signAccessToken({ sub: user.id, email: user.email })
  const newRefreshToken = await signRefreshToken({ sub: user.id, email: user.email })
  storeRefreshToken(user.id, newRefreshToken, new Date(Date.now() + 7 * 86400000).toISOString())

  res.json({
    success: true,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  })
})

// ─── Logout ────────────────────────────────────────────

router.post("/auth/logout", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  if (req.userId) {
    deleteAllRefreshTokensForUser(req.userId)
  }
  res.json({ success: true, message: "Logged out successfully" })
})

// ─── Profile ───────────────────────────────────────────

router.get("/auth/profile", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const user = getUserById(req.userId!)
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND")
  }

  res.json({ success: true, user })
})

// ─── Saved Solutions ───────────────────────────────────

router.post("/saved", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const { solution, problem } = req.body
  if (!solution || !problem) {
    throw new AppError("Solution data and problem query are required", 400)
  }

  const saved = saveSolution(req.userId!, solution, problem)
  res.status(201).json({ success: true, saved })
})

router.delete("/saved", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const { threadUrl } = req.body
  if (!threadUrl) {
    throw new AppError("Thread URL is required", 400)
  }

  unsaveSolution(req.userId!, threadUrl)
  res.json({ success: true, message: "Solution removed from saved" })
})

router.get("/saved", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const saved = getSavedSolutions(req.userId!)
  res.json({ success: true, saved, count: saved.length })
})

router.get("/saved/check", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const threadUrl = req.query.threadUrl as string
  if (!threadUrl) {
    throw new AppError("Thread URL query parameter is required", 400)
  }

  const saved = isSolutionSaved(req.userId!, threadUrl)
  res.json({ success: true, saved })
})

export default router
