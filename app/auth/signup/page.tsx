"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "sonner"
import { useAuth, type UserRole } from "@/lib/auth-context"
import { getDashboardPath } from "@/components/dashboard-shell"

const roles: { value: UserRole; label: string; description: string }[] = [
  { value: "user", label: "User", description: "Buy & sell properties" },
  { value: "agent", label: "Agent", description: "Professional real estate agent" },
  { value: "LEAD_EXECUTIVE", label: "Lead Executive", description: "Case management" },
  { value: "TEAM_LEADER", label: "Team Leader", description: "Team management" },
  { value: "VERIFICATION_EXECUTIVE", label: "Verification Exec", description: "Property verification" },
  { value: "QUALITY_CHECK", label: "Quality Check", description: "Quality assurance" },
  { value: "AREA_MANAGER", label: "Area Manager", description: "Area management" },
  { value: "STATE_HEAD", label: "State Head", description: "State operations" },
]

const signupSchema = z.object({
  firstName: z.string().min(2, { message: "First name must be at least 2 characters." }),
  lastName: z.string().min(2, { message: "Last name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(10, { message: "Phone number is required." }),
  password: z.string().min(8, { message: "Password must be at least 8 characters." }),
  role: z.enum(["user", "agent", "admin", "surveyor", "team", "government", "govt-partner", "LEAD_EXECUTIVE", "TEAM_LEADER", "VERIFICATION_EXECUTIVE", "QUALITY_CHECK", "AREA_MANAGER", "STATE_HEAD"]),
})

export default function SignupPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      role: "user",
    },
  })

  const handleSignup = async (values: z.infer<typeof signupSchema>) => {
    setLoading(true)

    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })

      const json = await res.json()

      if (res.ok && json.success) {
        toast.success("Registration successful")
        login(json.token, json.user)
        router.push(getDashboardPath(json.user.role))
      } else {
        toast.error(json.message || "Registration failed")
      }
    } catch (err) {
      console.error(err)
      toast.error("An unexpected error occurred during signup.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
      <p className="mt-1 text-sm text-muted-foreground">Get started with Bharat Bhoomi solutions</p>

      <Form {...form}>
        <form className="mt-6 flex flex-col gap-4" onSubmit={form.handleSubmit(handleSignup)}>
          <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="firstName" render={({ field }) => (
              <FormItem className="flex flex-col gap-1.5">
                <FormLabel>First Name</FormLabel>
                <FormControl><Input placeholder="Aarav" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="lastName" render={({ field }) => (
              <FormItem className="flex flex-col gap-1.5">
                <FormLabel>Last Name</FormLabel>
                <FormControl><Input placeholder="Sharma" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem className="flex flex-col gap-1.5">
              <FormLabel>Email</FormLabel>
              <FormControl><Input type="email" placeholder="aarav@example.com" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="phone" render={({ field }) => (
            <FormItem className="flex flex-col gap-1.5">
              <FormLabel>Phone Number</FormLabel>
              <FormControl><Input placeholder="+91 XXXXX XXXXX" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem className="flex flex-col gap-1.5">
              <FormLabel>Password</FormLabel>
              <FormControl><Input type="password" placeholder="Create password" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="role" render={({ field }) => (
            <FormItem className="flex flex-col gap-1.5">
              <FormLabel>Select Your Role</FormLabel>
              <FormControl>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => field.onChange(r.value)}
                      className={`flex flex-col items-start rounded-lg border-2 px-3 py-2.5 text-left transition-all duration-200 ${
                        field.value === r.value
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/40"
                      }`}
                    >
                      <span className="text-sm font-semibold">{r.label}</span>
                      <span className="text-xs text-muted-foreground mt-0.5">{r.description}</span>
                    </button>
                  ))}
                </div>
              </FormControl>
              <p className="text-[11px] text-muted-foreground">As a User, you can both list properties for sale and browse/inquire on listings.</p>
              <FormMessage />
            </FormItem>
          )} />

          <Button
            type="submit"
            disabled={loading}
            className="mt-2 w-full transition-transform hover:scale-[1.01] active:scale-[0.98]"
          >
            {loading ? "Signing Up..." : "Sign Up"}
          </Button>
        </form>
      </Form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {"Already have an account? "}
        <Link href="/auth/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
