import dotenv from "dotenv"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: join(__dirname, "..", ".env") })

export const config = {
  port: parseInt(process.env.PORT || "5001", 10),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  nodeEnv: process.env.NODE_ENV || "development",

  reddit: {
    clientId: process.env.REDDIT_CLIENT_ID || "",
    clientSecret: process.env.REDDIT_CLIENT_SECRET || "",
    username: process.env.REDDIT_USERNAME || "",
    password: process.env.REDDIT_PASSWORD || "",
    userAgent: "RedditDailyFix/1.0 (by /u/" + (process.env.REDDIT_USERNAME || "unknown") + ")",
  },

  redis: {
    url: process.env.REDIS_URL || "redis://localhost:6379",
  },

  database: {
    path: process.env.DATABASE_PATH || "./data/reddit_daily_fix.db",
  },

  rateLimit: {
    windowMs: 60 * 1000,
    maxRequests: 30,
  },

  solution: {
    minUpvotes: 50,
    minLength: 30,
    maxResults: 8,
  },
} as const

export type Config = typeof config
