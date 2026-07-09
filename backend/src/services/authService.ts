import { createRequire } from "node:module"
const nodeCrypto = createRequire(import.meta.url)("crypto") as typeof import("crypto")
import * as jose from "jose"

const JWT_ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-in-production-min-32-bytes",
)
const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-in-production-min-32-bytes",
)

const ACCESS_TOKEN_EXPIRY = "15m"
const REFRESH_TOKEN_EXPIRY = "7d"

export interface TokenPayload {
  sub: string
  email: string
  iat?: number
  exp?: number
}

const SALT_LENGTH = 16
const KEY_LENGTH = 64

export function hashPassword(password: string): string {
  const salt = nodeCrypto.randomBytes(SALT_LENGTH).toString("hex")
  const hash = nodeCrypto.scryptSync(password, salt, KEY_LENGTH).toString("hex")
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash) return false
  const computed = nodeCrypto.scryptSync(password, salt, KEY_LENGTH)
  const storedBuf = Buffer.from(hash, "hex")
  if (computed.length !== storedBuf.length) return false
  return nodeCrypto.timingSafeEqual(computed, storedBuf)
}

export async function signAccessToken(payload: Omit<TokenPayload, "iat" | "exp">): Promise<string> {
  return new jose.SignJWT({ ...payload, jti: nodeCrypto.randomUUID() } as jose.JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(JWT_ACCESS_SECRET)
}

export async function signRefreshToken(payload: Omit<TokenPayload, "iat" | "exp">): Promise<string> {
  return new jose.SignJWT({ ...payload, jti: nodeCrypto.randomUUID() } as jose.JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_EXPIRY)
    .sign(JWT_REFRESH_SECRET)
}

export async function verifyAccessToken(token: string): Promise<TokenPayload> {
  const { payload } = await jose.jwtVerify(token, JWT_ACCESS_SECRET)
  return {
    sub: payload.sub as string,
    email: payload.email as string,
    iat: payload.iat,
    exp: payload.exp,
  }
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload> {
  const { payload } = await jose.jwtVerify(token, JWT_REFRESH_SECRET)
  return {
    sub: payload.sub as string,
    email: payload.email as string,
    iat: payload.iat,
    exp: payload.exp,
  }
}
