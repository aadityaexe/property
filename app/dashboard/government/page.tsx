"use client"

import { Suspense } from "react"
import { GovernmentDashboardContent } from "@/components/government/GovernmentDashboardContent"

export default function GovernmentDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    }>
      <GovernmentDashboardContent />
    </Suspense>
  )
}
