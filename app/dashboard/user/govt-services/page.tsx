"use client"

import { Suspense } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardShell } from "@/components/dashboard-shell"
import { UserGovtServicesCatalogue } from "@/components/user-govt-requests"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"

function GovtServicesPageContent() {
  const { user } = useAuth()
  
  return (
    <DashboardShell title="Govt Services">
      <div className="max-w-7xl mx-auto">
        <UserGovtServicesCatalogue />
      </div>
    </DashboardShell>
  )
}

export default function GovtServicesPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <GovtServicesPageContent />
    </Suspense>
  )
}
