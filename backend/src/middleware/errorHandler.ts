import type { Request, Response, NextFunction } from "express"
import type { ApiError } from "../types/index.js"

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string,
  ) {
    super(message)
    this.name = "AppError"
  }

  toResponse(): ApiError {
    return {
      error: this.message,
      code: this.code,
    }
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error("❌ Error:", err.message)
  if (err.stack) {
    console.error("   Stack:", err.stack.split("\n").slice(0, 3).join("\n         "))
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json(err.toResponse())
    return
  }

  if (err.message?.includes("rate limit") || err.message?.includes("RATELIMIT")) {
    res.status(429).json({
      error: "Reddit's API is busy. Please try again in 30 seconds.",
      code: "RATE_LIMITED",
    })
    return
  }

  if (err.message?.includes("401") || err.message?.includes("UNAUTHORIZED")) {
    res.status(502).json({
      error: "RedditDailyFix is temporarily unavailable. Please try again later.",
      code: "AUTH_ERROR",
    })
    return
  }

  res.status(500).json({
    error: "Something went wrong on our end. We're working on it.",
    code: "INTERNAL_ERROR",
  })
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: "Endpoint not found",
    code: "NOT_FOUND",
  })
}
