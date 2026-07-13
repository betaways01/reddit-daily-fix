import { Router, type Response } from "express"
import { z } from "zod"
import { randomUUID } from "node:crypto"
import {
  createUser, getUserByEmail, getUserById, updateLastLogin,
  storeRefreshToken, getRefreshToken, deleteRefreshToken, deleteAllRefreshTokensForUser,
  saveSolution, unsaveSolution, getSavedSolutions, isSolutionSaved,
  getStaleSavedSolutions, markSavedSolutionValidated, deleteSavedSolutionById,
} from "../services/databaseService.js"
import { isContentStillAvailable } from "../services/redditService.js"
import {
  hashPassword, verifyPassword, signAccessToken, signRefreshToken, verifyRefreshToken,
} from "../services/authService.js"
import { authenticate, type AuthenticatedRequest } from "../middleware/auth.js"
import { AppError } from "../middleware/errorHandler.js"

const router = Router()

const registerSchema = z.object({
  email: z.string().email().max(255),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8).max(128),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

router.post("/auth/register", async (req: AuthenticatedRequest, res: Response) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0]?.message || "Invalid input", 400)
  const { email, username, password } = parsed.data
  if (getUserByEmail(email)) throw new AppError("An account with this email already exists", 409, "EMAIL_EXISTS")

  const id = randomUUID()
  const user = createUser(id, email, username, hashPassword(password))

  const accessToken = await signAccessToken({ sub: user.id, email: user.email })
  const refreshToken = await signRefreshToken({ sub: user.id, email: user.email })
  storeRefreshToken(user.id, refreshToken, new Date(Date.now() + 7 * 86400000).toISOString())

  res.status(201).json({ success: true, user, accessToken, refreshToken })
})

router.post("/auth/login", async (req: AuthenticatedRequest, res: Response) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError("Invalid input", 400)
  const { email, password } = parsed.data

  const user = getUserByEmail(email)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS")
  }
  updateLastLogin(user.id)

  const accessToken = await signAccessToken({ sub: user.id, email: user.email })
  const refreshToken = await signRefreshToken({ sub: user.id, email: user.email })
  storeRefreshToken(user.id, refreshToken, new Date(Date.now() + 7 * 86400000).toISOString())

  res.json({ success: true, user: { id: user.id, email: user.email, username: user.username, displayName: user.displayName, avatarUrl: user.avatarUrl, createdAt: user.createdAt, lastLogin: user.lastLogin }, accessToken, refreshToken })
})

router.post("/auth/refresh", async (req: AuthenticatedRequest, res: Response) => {
  const { refreshToken } = req.body
  if (!refreshToken) throw new AppError("Refresh token is required", 400)
  const stored = getRefreshToken(refreshToken)
  if (!stored) throw new AppError("Invalid refresh token", 401)

  const payload = await verifyRefreshToken(refreshToken)
  deleteRefreshToken(refreshToken)
  const user = getUserById(payload.sub)
  if (!user) throw new AppError("User not found", 404)

  const newAccessToken = await signAccessToken({ sub: user.id, email: user.email })
  const newRefreshToken = await signRefreshToken({ sub: user.id, email: user.email })
  storeRefreshToken(user.id, newRefreshToken, new Date(Date.now() + 7 * 86400000).toISOString())

  res.json({ success: true, accessToken: newAccessToken, refreshToken: newRefreshToken })
})

router.post("/auth/logout", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  if (req.userId) deleteAllRefreshTokensForUser(req.userId)
  res.json({ success: true, message: "Logged out" })
})

router.get("/auth/profile", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const user = getUserById(req.userId!)
  if (!user) throw new AppError("User not found", 404)
  res.json({ success: true, user })
})

router.post("/saved", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const { solution, problem } = req.body
  if (!solution || !problem) throw new AppError("Solution data and problem query required", 400)
  const saved = saveSolution(req.userId!, solution, problem)
  res.status(201).json({ success: true, saved })
})

router.delete("/saved", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const { threadUrl } = req.body
  if (!threadUrl) throw new AppError("Thread URL required", 400)
  unsaveSolution(req.userId!, threadUrl)
  res.json({ success: true })
})

// Reddit's terms require stored copies of content to be purged when the source
// is deleted or removed. Saved solutions are re-checked against Reddit at most
// once per 24h per entry (max 20 per request) before being returned.
const REVALIDATION_INTERVAL_MS = 24 * 60 * 60 * 1000

async function revalidateSavedSolutions(userId: string): Promise<void> {
  const cutoff = new Date(Date.now() - REVALIDATION_INTERVAL_MS)
    .toISOString().replace("T", " ").slice(0, 19)
  const stale = getStaleSavedSolutions(userId, cutoff)

  for (const entry of stale) {
    const available = await isContentStillAvailable(entry.sourceId)
    if (available === false) {
      deleteSavedSolutionById(entry.id)
    } else if (available === true) {
      markSavedSolutionValidated(entry.id)
    }
    // null → couldn't verify (API unconfigured or transient error): keep and retry later
  }
}

router.get("/saved", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await revalidateSavedSolutions(req.userId!)
  } catch {
    // Revalidation is best-effort — never block the user's saved list
  }
  const saved = getSavedSolutions(req.userId!)
  res.json({ success: true, saved, count: saved.length })
})

router.get("/saved/check", authenticate, async (req: AuthenticatedRequest, res: Response) => {
  const threadUrl = req.query.threadUrl as string
  if (!threadUrl) throw new AppError("threadUrl query parameter required", 400)
  res.json({ success: true, saved: isSolutionSaved(req.userId!, threadUrl) })
})

export default router
