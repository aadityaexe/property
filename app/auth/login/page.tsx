"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth, type UserRole } from "@/lib/auth-context"
import { getDashboardPath } from "@/components/dashboard-shell"

const roles: { value: UserRole; label: string; email: string }[] = [
  { value: "user", label: "User", email: "user@property.com" },
  { value: "agent", label: "Agent", email: "agent@property.com" },
  { value: "admin", label: "Admin", email: "admin@rajrealestate.com" },
  { value: "surveyor", label: "Surveyor", email: "surveyor@property.com" },
  { value: "team", label: "Team", email: "team@property.com" },
  { value: "government", label: "Govt", email: "govt@property.com" },
]

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState("user@property.com")
  const [password, setPassword] = useState("Password@123")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [otp, setOtp] = useState("")

  const handleRealLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      })
      const json = await res.json()
      if (res.ok && json.success) {
        login(json.token, json.user)
        router.push(getDashboardPath(json.user.role))
      } else {
        setError(json.message || "Login failed")
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (demoEmail: string, role: UserRole) => {
    // Fill in credentials based on role (using seed data defaults)
    setEmail(demoEmail)
    setPassword("Password@123")
    
    // Auto submit form
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: "Password@123" })
      })
      const json = await res.json()
      if (res.ok && json.success) {
        login(json.token, json.user)
        router.push(getDashboardPath(json.user.role))
      } else {
        setError(`Demo login failed. Make sure you ran the seed script!`)
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sign in to your Raj Real Estate account</p>

      <Tabs defaultValue="email" className="mt-6">
        <TabsList className="w-full">
          <TabsTrigger value="email" className="flex-1">Email</TabsTrigger>
          <TabsTrigger value="otp" className="flex-1">OTP</TabsTrigger>
        </TabsList>

        <TabsContent value="email">
          <form className="mt-4 flex flex-col gap-4" onSubmit={handleRealLogin}>
            {error && <div className="text-sm font-medium text-destructive">{error}</div>}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/auth/forgot-password" className="text-xs font-medium text-primary hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <Input id="password" type="password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" disabled={loading} className="w-full transition-transform hover:scale-[1.01] active:scale-[0.98]">
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="otp">
          <form className="mt-4 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleDemoLogin("user@property.com", "user") }}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" placeholder="+91 XXXXX XXXXX" defaultValue="+91 98765 43210" className="transition-shadow focus:shadow-md" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="otp">OTP</Label>
              <Input id="otp" placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} className="transition-shadow focus:shadow-md" />
              <Button type="button" variant="outline" size="sm" onClick={() => setOtp("123456")} className="transition-transform hover:scale-[1.02]">
                Send OTP
              </Button>
            </div>
            <Button type="submit" className="w-full transition-transform hover:scale-[1.01] active:scale-[0.98]">Verify & Sign In</Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="mt-8 rounded-lg border border-border bg-secondary/50 p-4">
        <p className="mb-3 text-center text-xs font-medium text-muted-foreground">Quick Demo Access (Choose Role)</p>
        <div className="grid grid-cols-3 gap-2">
          {roles.map((r) => (
            <Button key={r.value} variant="outline" size="sm" onClick={() => handleDemoLogin(r.email, r.value)} className="text-xs transition-all duration-200 hover:scale-[1.05] hover:border-primary hover:text-primary active:scale-95">
              {r.label}
            </Button>
          ))}
        </div>
        <p className="mt-2 text-center text-[10px] text-muted-foreground">Password for all demo accounts: <code className="font-mono">Password@123</code></p>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {"Don't have an account? "}
        <Link href="/auth/signup" className="font-medium text-primary hover:underline">Sign up</Link>
      </p>
    </div>
  )
}
