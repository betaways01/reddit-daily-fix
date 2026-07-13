import "express-async-errors"
import express from "express"
import { webcrypto } from "node:crypto"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { existsSync } from "node:fs"

if (!(globalThis as Record<string, unknown>).crypto) {
  ;(globalThis as Record<string, unknown>).crypto = webcrypto
}
import cors from "cors"
import { config } from "./config.js"
import { apiLimiter } from "./middleware/rateLimiter.js"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"
import searchRoutes from "./routes/search.js"
import authRoutes from "./routes/auth.js"

const app = express()

// When the frontend has been built (e.g. on Railway), serve it from this same
// service so the app is reachable at one public URL with a same-origin API.
const __dirname = dirname(fileURLToPath(import.meta.url))
const frontendDist = process.env.FRONTEND_DIST || join(__dirname, "..", "..", "frontend", "dist")
const hasFrontend = existsSync(join(frontendDist, "index.html"))

app.use(
  cors({
    origin: config.corsOrigin,
    methods: ["GET", "POST", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
)

app.use(express.json({ limit: "10kb" }))

if (hasFrontend) {
  app.use(express.static(frontendDist))
}

const apiIndex = (_req: express.Request, res: express.Response) => {
  res.json({
    name: "RedditDailyFix API",
    version: "1.0.0",
    docs: "/api/health",
    endpoints: {
      search: "POST /api/search",
      "suggest-subreddits": "POST /api/suggest-subreddits",
      history: "GET /api/history",
      "clear-history": "DELETE /api/history",
      health: "GET /api/health",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      refresh: "POST /api/auth/refresh",
      logout: "POST /api/auth/logout",
      profile: "GET /api/auth/profile",
      "saved-solutions": "GET /api/saved",
      "save-solution": "POST /api/saved",
      "unsave-solution": "DELETE /api/saved",
    },
  })
}

app.get("/api", apiIndex)
if (!hasFrontend) {
  app.get("/", apiIndex)
}

app.use("/api", apiLimiter)
app.use("/api", searchRoutes)
app.use("/api", authRoutes)

// SPA fallback: any non-API GET serves the frontend's index.html
if (hasFrontend) {
  app.get(/^\/(?!api(\/|$)).*/, (_req, res) => {
    res.sendFile(join(frontendDist, "index.html"))
  })
}

app.use(notFoundHandler)
app.use(errorHandler)

app.listen(config.port, () => {
  console.log(`\n🚀  RedditDailyFix API running on http://localhost:${config.port}`)
  console.log(`📡  Environment: ${config.nodeEnv}`)
  console.log(`🌐  CORS origin: ${config.corsOrigin}\n`)
})

export default app
