"use client"

import { useState, Suspense } from "react"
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

const otpSchema = z.object({
  phone: z.string().min(10, { message: "Phone number is required." }),
  otp: z.string().length(6, { message: "OTP must be 6 digits." }),
})

function LoginForm() {
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)

  // Read the callbackUrl set by the middleware on unauthorized access
  const callbackUrl = searchParams.get("callbackUrl") || searchParams.get("redirect") || null

  const emailForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "demo_user1@bharatbhoomi.com",
      password: "Password@123",
    },
  })

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      phone: "+91 98765 43210",
      otp: "",
    },
  })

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
        toast.error("Demo login failed. Make sure you ran the seed script!")
      }
    } catch (err) {
      toast.error("An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  const handleOtpLogin = async (values: z.infer<typeof otpSchema>) => {
    handleDemoLogin("demo_user1@bharatbhoomi.com", "user")
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sign in to your Bharat Bhoomi account</p>

      <Tabs defaultValue="email" className="mt-6">
        <TabsList className="w-full">
          <TabsTrigger value="email" className="flex-1">Email</TabsTrigger>
          <TabsTrigger value="otp" className="flex-1">OTP</TabsTrigger>
        </TabsList>

        <TabsContent value="email">
          <Form {...emailForm}>
            <form className="mt-4 flex flex-col gap-4" onSubmit={emailForm.handleSubmit(handleRealLogin)}>
              <FormField control={emailForm.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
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
                {loading ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="otp">
          <Form {...otpForm}>
            <form className="mt-4 flex flex-col gap-4" onSubmit={otpForm.handleSubmit(handleOtpLogin)}>
              <FormField control={otpForm.control} name="phone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl><Input placeholder="+91 XXXXX XXXXX" {...field} className="transition-shadow focus:shadow-md" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={otpForm.control} name="otp" render={({ field }) => (
                <FormItem>
                  <FormLabel>OTP</FormLabel>
                  <div className="flex flex-col gap-2">
                    <FormControl><Input placeholder="Enter 6-digit OTP" maxLength={6} {...field} className="transition-shadow focus:shadow-md" /></FormControl>
                    <Button type="button" variant="outline" size="sm" onClick={() => otpForm.setValue("otp", "123456")} className="transition-transform hover:scale-[1.02]">
                      Send OTP
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full transition-transform hover:scale-[1.01] active:scale-[0.98]">Verify & Sign In</Button>
            </form>
          </Form>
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

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="animate-pulse h-96 rounded-xl bg-secondary/50" />}>
      <LoginForm />
    </Suspense>
  )
}
