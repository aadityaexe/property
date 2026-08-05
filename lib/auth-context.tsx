"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { getDashboardPath } from "@/components/dashboard-shell"

export type UserRole = "user" | "buyer" | "seller" | "renter" | "agent" | "govt-partner" | "team" | "admin" | "surveyor" | "government" | "LEAD_EXECUTIVE" | "TEAM_LEADER" | "VERIFICATION_EXECUTIVE" | "QUALITY_CHECK" | "AREA_MANAGER" | "STATE_HEAD"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (token: string, userData: any) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await fetch("/api/v1/auth/me", {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        const json = await res.json()
        if (res.ok && json.success && json.data) {
          setUser({
            id: json.data.id,
            name: `${json.data.firstName || ''} ${json.data.lastName || ''}`.trim() || json.data.email,
            email: json.data.email,
            role: (json.data.role || 'user').toLowerCase() as UserRole,
            phone: json.data.phone,
            avatar: json.data.profile?.avatarUrl
          })
        } else {
          localStorage.removeItem("token")
          setUser(null)
        }
      } catch (error) {
        console.error("Failed to restore session", error)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }
    initAuth()
  }, [])

  const login = useCallback((token: string, userData: any) => {
    if (token) localStorage.setItem("token", token)
    setUser({
      id: userData.id,
      name: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || userData.email,
      email: userData.email,
      role: (userData.role || 'user').toLowerCase() as UserRole,
      phone: userData.phone,
      avatar: userData.profile?.avatarUrl
    })
  }, [])

  const logout = useCallback(async () => {
    localStorage.removeItem("token")
    setUser(null)
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {}
    router.push("/auth/login")
  }, [router])

  // Listen for auth:logout events dispatched by axios interceptor on 401
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null)
      router.push("/auth/login")
    }
    window.addEventListener('auth:logout', handleForceLogout)
    return () => window.removeEventListener('auth:logout', handleForceLogout)
  }, [router])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
