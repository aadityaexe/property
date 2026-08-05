"use client"

import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import logo from "@/public/logo.jpeg"
import { Button } from "@/components/ui/button"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated && user) {
      const normalizedRole = (user.role || '').toLowerCase();
      // Admin has full access
      if (normalizedRole === "admin") return;

      // Only 'user' role uses the unified user dashboard
      const segments = (pathname ?? "").split("/");
      const requestedDashboard = segments.length > 2 ? segments[2] : "";

      // Determine the canonical dashboard path for this user's role
      const caseRoles = ['lead_executive', 'team_leader', 'verification_executive', 'quality_check', 'area_manager', 'state_head'];
      const canonicalDash = normalizedRole === "team" ? "team" : normalizedRole === "user" ? "user" : caseRoles.includes(normalizedRole) ? "cases" : normalizedRole;

      // Exempt shared dashboard paths from redirection
      const sharedDashboards = ["chat", "documents", "govt-services", "verification", "cases"];

      if (requestedDashboard && 
          requestedDashboard !== canonicalDash && 
          !sharedDashboards.includes(requestedDashboard)) {
        router.replace(`/dashboard/${canonicalDash}`);
      }
    }
  }, [isAuthenticated, user, pathname, router]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 overflow-hidden items-center justify-center rounded-xl bg-primary/10">
            <Image src={logo} alt="Bharat Bhoomi Logo" width={56} height={56} className="object-cover" />
          </div>
          <h1 className="text-xl font-bold text-foreground">Authentication Required</h1>
          <p className="mt-2 text-sm text-muted-foreground">Please sign in to access your dashboard</p>
          <Link href="/auth/login">
            <Button className="mt-4">Sign In</Button>
          </Link>
        </div>
      </div>
    )
  }

  // If authenticated but the role does not match the dashboard, render nothing (prevent flash before redirect)
  if (user && (user.role || '').toLowerCase() !== "admin") {
    const normalizedRole = (user.role || '').toLowerCase();
    const segments = (pathname ?? "").split("/");
    const requestedDashboard = segments.length > 2 ? segments[2] : "";
    const caseRoles = ['lead_executive', 'team_leader', 'verification_executive', 'quality_check', 'area_manager', 'state_head'];
    const canonicalDash = normalizedRole === "team" ? "team" : normalizedRole === "user" ? "user" : caseRoles.includes(normalizedRole) ? "cases" : normalizedRole;
    const sharedDashboards = ["chat", "documents", "govt-services", "verification", "cases"];
    if (requestedDashboard && 
        requestedDashboard !== canonicalDash && 
        !sharedDashboards.includes(requestedDashboard)) {
      return null;
    }
  }

  return (
    <>
      {children}
    </>
  )
}
