"use client"

import { Suspense } from "react"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"
import { UserDashboardContent } from "@/components/dashboard/user/UserDashboardContent"

export default function UserDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <UserDashboardContent />
    </Suspense>
  )
}