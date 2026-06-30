"use client"

import { Suspense } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardShell } from "@/components/dashboard-shell"
import { UserGovtRequestsList } from "@/components/user-govt-requests"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"

function GovtRequestsPageContent() {
  const { user } = useAuth()
  
  return (
    <DashboardShell title="Govt Services">
      <div className="max-w-7xl mx-auto">
        <UserGovtRequestsList />
      </div>
    </DashboardShell>
  )
}

export default function GovtRequestsPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <GovtRequestsPageContent />
    </Suspense>
  )
}
