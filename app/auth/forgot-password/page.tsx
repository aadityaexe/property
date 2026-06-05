"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Mail } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      })
      const json = await res.json()
      
      if (res.ok && json.success) {
        setSuccess(json.message || "Reset link sent to your email.")
      } else {
        setError(json.message || "Failed to process request.")
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/auth/login" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to login
        </Link>
      </div>

      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
        <Mail className="h-6 w-6 text-primary" />
      </div>

      <h1 className="text-2xl font-bold text-foreground">Forgot Password?</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        No worries, we'll send you reset instructions.
      </p>

      {success ? (
        <div className="mt-8 rounded-lg border border-green-500/20 bg-green-500/10 p-4">
          <p className="text-sm font-medium text-green-600">{success}</p>
        </div>
      ) : (
        <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
          {error && <div className="text-sm font-medium text-destructive">{error}</div>}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email address</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="Enter your email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full mt-2 transition-transform hover:scale-[1.01] active:scale-[0.98]">
            {loading ? "Sending..." : "Reset Password"}
          </Button>
        </form>
      )}
    </div>
  )
}
