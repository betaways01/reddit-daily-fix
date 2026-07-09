import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import { authApi } from "../services/api.js"

interface User {
  id: string
  email: string
  username: string
  displayName: string
  avatarUrl?: string
  createdAt: string
}

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  getAccessToken: () => string | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getStoredTokens(): { access: string | null; refresh: string | null } {
  try {
    return {
      access: localStorage.getItem("access_token"),
      refresh: localStorage.getItem("refresh_token"),
    }
  } catch {
    return { access: null, refresh: null }
  }
}

function setStoredTokens(access: string, refresh: string): void {
  try {
    localStorage.setItem("access_token", access)
    localStorage.setItem("refresh_token", refresh)
  } catch { /* ignore */ }
}

function clearStoredTokens(): void {
  try {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
  } catch { /* ignore */ }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const { access, refresh } = getStoredTokens()
    if (access && refresh) {
      authApi.getProfile(access)
        .then((profile) => setUser(profile))
        .catch(async () => {
          if (refresh) {
            try {
              const tokens = await authApi.refresh(refresh)
              setStoredTokens(tokens.accessToken, tokens.refreshToken)
              const profile = await authApi.getProfile(tokens.accessToken)
              setUser(profile)
            } catch {
              clearStoredTokens()
            }
          } else {
            clearStoredTokens()
          }
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password)
    setStoredTokens(result.accessToken, result.refreshToken)
    setUser(result.user)
  }, [])

  const register = useCallback(async (email: string, username: string, password: string) => {
    const result = await authApi.register(email, username, password)
    setStoredTokens(result.accessToken, result.refreshToken)
    setUser(result.user)
  }, [])

  const logout = useCallback(async () => {
    const { access } = getStoredTokens()
    try {
      if (access) await authApi.logout(access)
    } catch { /* ignore */ }
    clearStoredTokens()
    setUser(null)
  }, [])

  const getAccessToken = useCallback((): string | null => {
    const { access } = getStoredTokens()
    return access
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        getAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
