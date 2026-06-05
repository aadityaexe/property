"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lock, ArrowRight } from "lucide-react"

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setError("Invalid or missing reset token.")
    }
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password })
      })
      const json = await res.json()
      
      if (res.ok && json.success) {
        setSuccess(json.message || "Password successfully reset.")
      } else {
        setError(json.message || "Failed to reset password.")
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 mx-auto">
          <Lock className="h-6 w-6 text-destructive" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Invalid Link</h1>
        <p className="mt-2 text-sm text-muted-foreground mb-6">
          This password reset link is invalid or has expired.
        </p>
        <Button asChild className="w-full">
          <Link href="/auth/forgot-password">Request New Link</Link>
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
        <Lock className="h-6 w-6 text-primary" />
      </div>

      <h1 className="text-2xl font-bold text-foreground">Set new password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your new password must be different from previously used passwords.
      </p>

      {success ? (
        <div className="mt-8">
          <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4 mb-6">
            <p className="text-sm font-medium text-green-600">{success}</p>
          </div>
          <Button asChild className="w-full">
            <Link href="/auth/login">
              Continue to Login <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
          {error && <div className="text-sm font-medium text-destructive">{error}</div>}
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">New Password</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="Enter new password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              minLength={6}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input 
              id="confirmPassword" 
              type="password" 
              placeholder="Confirm new password" 
              value={confirmPassword} 
              onChange={e => setConfirmPassword(e.target.value)} 
              required 
              minLength={6}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full mt-2 transition-transform hover:scale-[1.01] active:scale-[0.98]">
            {loading ? "Resetting..." : "Reset Password"}
          </Button>
        </form>
      )}
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>}>
      <ResetPasswordForm />
    </Suspense>
  )
}
