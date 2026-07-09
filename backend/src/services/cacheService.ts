import type { Solution } from "../types/index.js"

interface CacheEntry {
  data: Solution[]
  timestamp: number
}

const TTL_MS = 5 * 60 * 1000

const memoryCache = new Map<string, CacheEntry>()

let redisAvailable = false

async function tryRedisConnection(url: string): Promise<boolean> {
  try {
    const { default: Redis } = await import("ioredis")
    const redis = new Redis(url, {
      maxRetriesPerRequest: 1,
      retryStrategy() {
        return null
      },
      lazyConnect: true,
    })

    await redis.connect()
    const pong = await redis.ping()
    if (pong === "PONG") {
      redis.disconnect()
      return true
    }
    redis.disconnect()
    return false
  } catch {
    return false
  }
}

let redisClient: InstanceType<typeof import("ioredis").default> | null = null

async function getRedisClient(): Promise<InstanceType<typeof import("ioredis").default> | null> {
  if (redisClient) return redisClient
  if (!redisAvailable) {
    const url = process.env.REDIS_URL || "redis://localhost:6379"
    redisAvailable = await tryRedisConnection(url)
    if (!redisAvailable) {
      console.log("ℹ️  Redis not available – using in-memory cache")
      return null
    }
  }
  try {
    const { default: Redis } = await import("ioredis")
    redisClient = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
      maxRetriesPerRequest: 2,
    })
    console.log("✅ Redis connected – caching enabled")
    return redisClient
  } catch {
    return null
  }
}

function cacheKey(query: string, subreddits: string[]): string {
  const sorted = [...subreddits].sort().join(",")
  return `rd:results:${query}:${sorted}`
}

export async function getCachedResults(query: string, subreddits: string[]): Promise<Solution[] | null> {
  const key = cacheKey(query, subreddits)
  const now = Date.now()

  const memEntry = memoryCache.get(key)
  if (memEntry && now - memEntry.timestamp < TTL_MS) {
    return memEntry.data
  }

  try {
    const client = await getRedisClient()
    if (!client) return null

    const raw = await client.get(key)
    if (!raw) return null

    const entry = JSON.parse(raw) as CacheEntry
    if (now - entry.timestamp < TTL_MS) {
      memoryCache.set(key, entry)
      return entry.data
    }
  } catch {
    // Redis miss / error - fall through
  }

  return null
}

export async function setCachedResults(query: string, subreddits: string[], data: Solution[]): Promise<void> {
  const key = cacheKey(query, subreddits)
  const entry: CacheEntry = { data, timestamp: Date.now() }

  memoryCache.set(key, entry)

  try {
    const client = await getRedisClient()
    if (client) {
      await client.setex(key, Math.floor(TTL_MS / 1000), JSON.stringify(entry))
    }
  } catch {
    // Silently fail on Redis write - memory cache still works
  }
}

export async function invalidateCache(query?: string): Promise<void> {
  if (query) {
    const lower = query.toLowerCase()
    for (const key of memoryCache.keys()) {
      if (key.includes(lower)) {
        memoryCache.delete(key)
      }
    }
  } else {
    memoryCache.clear()
  }

  try {
    const client = await getRedisClient()
    if (client) {
      if (query) {
        const keys = await client.keys(`rd:results:*${query.toLowerCase()}*`)
        if (keys.length > 0) {
          await client.del(...keys)
        }
      } else {
        const keys = await client.keys("rd:results:*")
        if (keys.length > 0) {
          await client.del(...keys)
        }
      }
    }
  } catch {
    // Silently fail
  }
}
