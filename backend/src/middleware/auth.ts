import type { Request, Response, NextFunction } from "express"
import { verifyAccessToken } from "../services/authService.js"

export interface AuthenticatedRequest extends Request {
  userId?: string
  userEmail?: string
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const header = req.headers.authorization
    if (!header || !header.startsWith("Bearer ")) {
      res.status(401).json({ error: "Authentication required", code: "AUTH_REQUIRED" })
      return
    }

    const token = header.slice(7)
    const payload = await verifyAccessToken(token)

    req.userId = payload.sub
    req.userEmail = payload.email
    next()
  } catch {
    res.status(401).json({ error: "Invalid or expired token", code: "INVALID_TOKEN" })
  }
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization
  if (header?.startsWith("Bearer ")) {
    const token = header.slice(7)
    verifyAccessToken(token)
      .then((payload) => {
        req.userId = payload.sub
        req.userEmail = payload.email
        next()
      })
      .catch(() => next())
  } else {
    next()
  }
}
