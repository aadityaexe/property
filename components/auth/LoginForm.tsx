"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { useAuth, type UserRole } from "@/lib/auth-context"
import { getDashboardPath } from "@/components/dashboard-shell"
import { Mail, Phone, Lock, Send, RefreshCw } from "lucide-react"

const roles: { value: UserRole; label: string; email: string }[] = [
  { value: "user", label: "User", email: "demo_user1@bharatbhoomi.com" },
  { value: "agent", label: "Agent", email: "demo_agent1@bharatbhoomi.com" },
  { value: "admin", label: "Admin", email: "admin@rajrealestate.com" },
  { value: "surveyor", label: "Surveyor", email: "demo_surveyor1@bharatbhoomi.com" },
  { value: "team", label: "Team", email: "demo_team1@bharatbhoomi.com" },
  { value: "government", label: "Govt", email: "demo_government1@bharatbhoomi.com" },
]

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
})

const emailOtpSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  otp: z.string().length(6, { message: "OTP must be 6 digits." }),
})

export function LoginForm() {
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [loading, setLoading] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  // Read the callbackUrl set by the middleware on unauthorized access
  const callbackUrl = searchParams.get("callbackUrl") || searchParams.get("redirect") || null

  const emailForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "demo_user1@bharatbhoomi.com",
      password: "Password@123",
    },
  })

  const emailOtpForm = useForm<z.infer<typeof emailOtpSchema>>({
    resolver: zodResolver(emailOtpSchema),
    defaultValues: {
      email: "",
      otp: "",
    },
  })

  // Timer countdown for resend OTP button
  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  /** After successful login, go to callbackUrl if safe, otherwise the role dashboard */
  function redirectAfterLogin(role: string) {
    if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")) {
      router.push(callbackUrl)
    } else {
      router.push(getDashboardPath(role as UserRole))
    }
  }

  const handleRealLogin = async (values: z.infer<typeof loginSchema>) => {
    setLoading(true)
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success("Login successful")
        login(json.token, json.user)
        redirectAfterLogin(json.user.role)
      } else {
        toast.error(json.message || "Login failed")
      }
    } catch (err) {
      toast.error("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (demoEmail: string, role: UserRole) => {
    emailForm.setValue("email", demoEmail)
    emailForm.setValue("password", "Password@123")
    
    setLoading(true)
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: "Password@123" })
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success(`Logged in as ${role}`)
        login(json.token, json.user)
        redirectAfterLogin(json.user.role)
      } else {
        toast.error("Demo login failed. Make sure database is seeded.")
      }
    } catch (err) {
      toast.error("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handleSendEmailOtp = async () => {
    const emailValue = emailOtpForm.getValues("email")
    if (!emailValue || !z.string().email().safeParse(emailValue).success) {
      emailOtpForm.setError("email", { message: "Please enter a valid email address before sending OTP." })
      return
    }

    setSendingOtp(true)
    try {
      const res = await fetch("/api/v1/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailValue, purpose: "login" }),
      })
      const json = await res.json()

      if (res.ok && json.success) {
        toast.success(json.message || "OTP code sent to your email!")
        setResendCooldown(60) // 60 seconds cooldown
      } else {
        toast.error(json.message || "Failed to send OTP code.")
      }
    } catch (err) {
      toast.error("Network error while sending OTP.")
    } finally {
      setSendingOtp(false)
    }
  }

  const handleVerifyEmailOtp = async (values: z.infer<typeof emailOtpSchema>) => {
    setVerifyingOtp(true)
    try {
      const res = await fetch("/api/v1/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, code: values.otp }),
      })
      const json = await res.json()

      if (res.ok && json.success) {
        toast.success("OTP Verified! Logged in successfully.")
        login(json.token, json.user)
        redirectAfterLogin(json.user.role)
      } else {
        toast.error(json.message || "Verification failed. Check code and try again.")
      }
    } catch (err) {
      toast.error("Network error while verifying OTP.")
    } finally {
      setVerifyingOtp(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sign in to your Bharat Bhoomi account</p>

      <Tabs defaultValue="email" className="mt-6">
        <TabsList className="w-full">
          <TabsTrigger value="email" className="flex-1">Password Login</TabsTrigger>
          <TabsTrigger value="otp" className="flex-1">Nodemailer OTP</TabsTrigger>
        </TabsList>

        {/* Password Login Tab */}
        <TabsContent value="email">
          <Form {...emailForm}>
            <form className="mt-4 flex flex-col gap-4" onSubmit={emailForm.handleSubmit(handleRealLogin)}>
              <FormField control={emailForm.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl><Input placeholder="your@email.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={emailForm.control} name="password" render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Password</FormLabel>
                    <Link href="/auth/forgot-password" className="text-xs font-medium text-primary hover:underline">
                      Forgot Password?
                    </Link>
                  </div>
                  <FormControl><Input type="password" placeholder="Enter password" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" disabled={loading} className="w-full transition-transform hover:scale-[1.01] active:scale-[0.98]">
                {loading ? "Signing In..." : "Sign In with Password"}
              </Button>
            </form>
          </Form>
        </TabsContent>

        {/* Nodemailer OTP Login Tab */}
        <TabsContent value="otp">
          <Form {...emailOtpForm}>
            <form className="mt-4 flex flex-col gap-4" onSubmit={emailOtpForm.handleSubmit(handleVerifyEmailOtp)}>
              <FormField control={emailOtpForm.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address for OTP</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input placeholder="name@example.com" {...field} className="transition-shadow focus:shadow-md" />
                    </FormControl>
                    <Button 
                      type="button" 
                      variant="secondary"
                      disabled={sendingOtp || resendCooldown > 0}
                      onClick={handleSendEmailOtp}
                      className="whitespace-nowrap shrink-0 transition-transform hover:scale-[1.02]"
                    >
                      {sendingOtp ? (
                        <>
                          <RefreshCw className="mr-1 h-3.5 w-3.5 animate-spin" />
                          Sending...
                        </>
                      ) : resendCooldown > 0 ? (
                        `Resend (${resendCooldown}s)`
                      ) : (
                        <>
                          <Send className="mr-1 h-3.5 w-3.5" />
                          Send OTP
                        </>
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={emailOtpForm.control} name="otp" render={({ field }) => (
                <FormItem>
                  <FormLabel>6-Digit OTP Code</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter 6-digit code sent to your email" 
                      maxLength={6} 
                      {...field} 
                      className="text-center font-mono tracking-widest text-lg transition-shadow focus:shadow-md" 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <Button type="submit" disabled={verifyingOtp} className="w-full transition-transform hover:scale-[1.01] active:scale-[0.98]">
                {verifyingOtp ? "Verifying OTP..." : "Verify OTP & Sign In"}
              </Button>
            </form>
          </Form>
        </TabsContent>
      </Tabs>

      {/* Demo Roles */}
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
