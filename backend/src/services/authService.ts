import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto"
import * as jose from "jose"
import { config } from "../config.js"

const JWT_ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-in-production-min-32-bytes",
)
const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-in-production-min-32-bytes",
)

const ACCESS_TOKEN_EXPIRY = "15m"
const REFRESH_TOKEN_EXPIRY = "7d"

export interface TokenPayload {
  sub: string // user id
  email: string
  iat?: number
  exp?: number
}

const SALT_LENGTH = 16
const KEY_LENGTH = 64

export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_LENGTH).toString("hex")
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex")
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash) return false
  const computed = scryptSync(password, salt, KEY_LENGTH)
  const storedBuf = Buffer.from(hash, "hex")
  if (computed.length !== storedBuf.length) return false
  return timingSafeEqual(computed, storedBuf)
}

export async function signAccessToken(payload: Omit<TokenPayload, "iat" | "exp">): Promise<string> {
  return new jose.SignJWT({ ...payload, jti: randomUUID() } as jose.JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(JWT_ACCESS_SECRET)
}

export async function signRefreshToken(payload: Omit<TokenPayload, "iat" | "exp">): Promise<string> {
  return new jose.SignJWT({ ...payload, jti: randomUUID() } as jose.JWTPayload)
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
