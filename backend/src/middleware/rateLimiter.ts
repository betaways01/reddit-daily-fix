import rateLimit from "express-rate-limit"
import { config } from "../config.js"

export const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "RedditDailyFix is busy right now. Please wait a moment before searching again.",
    retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
  },
  keyGenerator: (req) => {
    return req.ip || req.headers["x-forwarded-for"] as string || "unknown"
  },
})

export const strictLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests from this IP. Please try again in a minute.",
    retryAfter: 60,
  },
})
