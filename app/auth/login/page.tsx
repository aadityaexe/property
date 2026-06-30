"use client"

import { Suspense } from "react"
import { LoginForm } from "@/components/auth/LoginForm"

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="animate-pulse h-96 rounded-xl bg-secondary/50" />}>
      <LoginForm />
    </Suspense>
  )
}
