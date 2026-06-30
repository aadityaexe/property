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
  loginAsRole: (role: UserRole) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// For demo fallback if the DB is unseeded
const demoUsers: Record<string, User> = {
  user: { id: "U001", name: "Vikash Kumar", email: "user@property.com", role: "user", phone: "+91 98765xxxxx" },
  agent: { id: "U003", name: "Amit Singh", email: "amit@example.com", role: "agent", phone: "+91 76543xxxxx" },
  "govt-partner": { id: "U004", name: "Suresh Patel", email: "suresh@example.com", role: "govt-partner" },
  government: { id: "U004", name: "Sunita Patel", email: "govt@property.com", role: "government" },
  team: { id: "U005", name: "Priya Das", email: "priya@example.com", role: "team" },
  admin: { id: "U006", name: "Raj Admin", email: "admin@rajrealestate.com", role: "admin" },
  surveyor: { id: "U007", name: "Rahul Verma", email: "rahul@example.com", role: "surveyor" },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token")
      if (token) {
        try {
          const res = await fetch("/api/v1/auth/me", {
            headers: { Authorization: `Bearer ${token}` }
          })
          const json = await res.json()
          if (res.ok && json.success) {
            setUser({
              id: json.data.id,
              name: `${json.data.firstName || ''} ${json.data.lastName || ''}`.trim() || json.data.email,
              email: json.data.email,
              role: json.data.role as UserRole,
              phone: json.data.phone,
              avatar: json.data.profile?.avatarUrl
            })
          } else {
            localStorage.removeItem("token")
          }
        } catch (error) {
          console.error("Failed to restore session", error)
        }
      }
      setIsLoading(false)
    }
    initAuth()
  }, [])

  const login = useCallback((token: string, userData: any) => {
    localStorage.setItem("token", token)
    setUser({
      id: userData.id,
      name: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || userData.email,
      email: userData.email,
      role: userData.role as UserRole,
      phone: userData.phone,
      avatar: userData.profile?.avatarUrl
    })
  }, [])

  const loginAsRole = useCallback((role: UserRole) => {
    setUser(demoUsers[role])
  }, [])

  const logout = useCallback(async () => {
    localStorage.removeItem("token")
    setUser(null)
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST' });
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
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, loginAsRole, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
