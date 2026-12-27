"use client"

import React from "react"

import Link from "next/link"
import Image from "next/image"
import logo from "@/public/logo.jpeg"
import { usePathname, useSearchParams, useRouter } from "next/navigation"
import { Suspense } from "react"
import { Bell, LogOut, User, Home, Building2, Users, MessageSquare, Heart, Send, Inbox, Calendar, UserCircle, Activity, Briefcase, Landmark, BookOpen, MessageCircle, HelpCircle, ClipboardList, BadgeIndianRupee, TrendingUp, CreditCard, Wallet, FileCheck, Award, Phone } from "lucide-react"
import { useAuth, type UserRole } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import type { LucideIcon } from "lucide-react"

import { getNavGroups, type NavItem, type NavGroup } from "@/lib/navigation"
import { NotificationsDropdown } from "@/components/notifications-dropdown"
import { Tip } from "@/components/ui/tip"

interface DashboardShellProps {
  children: React.ReactNode
  navItems?: NavItem[]       // Legacy flat override (still supported)
  navGroups?: NavGroup[]     // New grouped override
  title: string
  description?: string
}

// ── Shell component ───────────────────────────────────────────────────────────

export function DashboardShell({ children, navItems = [], navGroups, title, description }: DashboardShellProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  // Resolve the final grouped nav structure
  const finalNavGroups = React.useMemo((): NavGroup[] => {
    // If explicit navGroups passed, use them
    if (navGroups && navGroups.length > 0) return navGroups;
    // If legacy flat navItems passed, wrap in single group
    if (navItems && navItems.length > 0) return [{ label: title, items: navItems }];
    // Auto-generate from user role
    if (!user) return [];
    return getNavGroups(user.role);
  }, [navGroups, navItems, user, title])

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar className="border-r border-sidebar-border bg-gradient-to-b from-sidebar to-sidebar/98">
        <SidebarHeader className="border-b border-sidebar-border p-4">
          <Link href="/" className="flex items-center gap-2.5 group/logo">
            <div className="flex h-9 w-9 overflow-hidden items-center justify-center rounded-lg border border-primary/20 bg-background shadow-[0_0_10px_rgba(26,122,79,0.1)] group-hover/logo:border-primary/40 transition-all duration-300">
              <Image src={logo} alt="Bharat Bhoomi Logo" width={36} height={36} className="object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-black uppercase tracking-wider text-sidebar-foreground leading-none">Bharat Bhoomi</span>
              <span className="text-[8px] text-primary font-semibold tracking-widest uppercase mt-1 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" /> Verified Portal
              </span>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent className="overflow-y-auto">
          <Suspense fallback={<SidebarGroupsFallback groups={finalNavGroups} pathname={pathname} />}>
            <SidebarGroupsWithParams groups={finalNavGroups} pathname={pathname} />
          </Suspense>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-4">
          <div className="flex items-center justify-between rounded-xl bg-sidebar-accent/15 border border-sidebar-border/40 p-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary font-bold text-xs">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="h-full w-full rounded-lg object-cover" />
                ) : (
                  <span>{(user?.name || "G")[0].toUpperCase()}</span>
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="truncate text-xs font-semibold text-sidebar-foreground leading-tight">{user?.name ?? "Guest"}</span>
                <span className="truncate text-[9px] text-sidebar-foreground/45 capitalize mt-0.5">{user?.role ?? "—"}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-sidebar-foreground/40 hover:text-destructive hover:bg-destructive/10 rounded-md shrink-0 transition-colors"
              onClick={logout}
              tooltip="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card/90 px-3 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Tip label="Toggle Sidebar">
              <SidebarTrigger className="h-8 w-8 shrink-0" />
            </Tip>
            <div className="h-4 w-px bg-border shrink-0" />
            <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium min-w-0">
              <span className="hidden sm:inline">Portal</span>
              <span className="hidden sm:inline">/</span>
              <span className="hidden sm:inline capitalize">{user?.role || "user"}</span>
              <span className="hidden sm:inline">/</span>
              <span className="text-foreground font-semibold truncate">{title}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <NotificationsDropdown user={user} />
            <div className="h-4 w-px bg-border mx-0.5 sm:mx-1" />
            <Button variant="ghost" size="icon" tooltip="Sign Out" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-gray-50 to-gray-100/50">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

// ── Helper to redirect to the correct dashboard based on role ─────────────────

export function getDashboardPath(role: UserRole): string {
  const paths: Record<string, string> = {
    user: "/dashboard/user",
    buyer: "/dashboard/user",
    seller: "/dashboard/user",
    renter: "/dashboard/user",
    agent: "/dashboard/agent",
    "govt-partner": "/dashboard/government",
    government: "/dashboard/government",
    team: "/dashboard/admin",
    admin: "/dashboard/admin",
    surveyor: "/dashboard/surveyor",
    LEAD_EXECUTIVE: "/dashboard/cases",
    TEAM_LEADER: "/dashboard/cases",
    VERIFICATION_EXECUTIVE: "/dashboard/cases",
    QUALITY_CHECK: "/dashboard/cases",
    AREA_MANAGER: "/dashboard/cases",
    STATE_HEAD: "/dashboard/cases",
  }
  const raw = String(role || "");
  return paths[raw] || paths[raw.toUpperCase()] || paths[raw.toLowerCase()] || "/"
}

// ── Shared nav item renderer ──────────────────────────────────────────────────

function NavItemLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const currentPathname = usePathname()
  const router = useRouter()

  // Detect if this is a same-page tab link (same pathname, different query params)
  const [itemPath, itemQuery] = item.href.split('?')
  const isSamePageTabLink = itemPath === currentPathname && !!itemQuery

  const handleClick = (e: React.MouseEvent) => {
    if (isSamePageTabLink) {
      e.preventDefault()
      router.replace(item.href, { scroll: false })
    }
  }

  return (
    <SidebarMenuItem key={item.label}>
      <SidebarMenuButton asChild isActive={isActive}>
        <Link
          href={item.href}
          onClick={handleClick}
          className={`group/item relative flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
            isActive
              ? "bg-white/10 text-white font-semibold"
              : "text-sidebar-foreground/70 hover:bg-white/5 hover:text-sidebar-foreground"
          }`}
        >
          <item.icon className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover/item:scale-110 ${
            isActive ? "text-white" : "text-sidebar-foreground/50 group-hover/item:text-sidebar-foreground"
          }`} />
          <span className="text-xs">{item.label}</span>
          {isActive && (
            <span className="absolute right-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-l-md bg-white shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
          )}
          {item.badge ? (
            <Badge variant="secondary" className="ml-auto text-[9px] px-1.5 py-0 h-4">
              {item.badge}
            </Badge>
          ) : null}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

// ── Client component: grouped sidebar with useSearchParams ────────────────────

function SidebarGroupsWithParams({ groups, pathname }: { groups: NavGroup[]; pathname: string }) {
  const searchParams = useSearchParams()
  const currentTab = searchParams.get("tab")

  function isItemActive(item: NavItem): boolean {
    const [itemPath, itemQuery] = item.href.split('?')
    if (pathname !== itemPath) return false
    const itemParams = new URLSearchParams(itemQuery || '')
    const itemTab = itemParams.get('tab')
    if (itemTab) return currentTab === itemTab
    return !currentTab
  }

  return (
    <>
      {groups.map((group, gi) => (
        <SidebarGroup key={group.label} className={gi > 0 ? "pt-0" : ""}>
          <SidebarGroupLabel className="px-3 text-[9px] font-bold uppercase tracking-widest text-sidebar-foreground/35 mb-0.5">
            {group.label}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-1.5 gap-0.5">
              {group.items.map((item) => (
                <NavItemLink key={item.label} item={item} isActive={isItemActive(item)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  )
}

// ── Fallback: same groups but active state by pathname only ───────────────────

function SidebarGroupsFallback({ groups, pathname }: { groups: NavGroup[]; pathname: string }) {
  return (
    <>
      {groups.map((group, gi) => (
        <SidebarGroup key={group.label} className={gi > 0 ? "pt-0" : ""}>
          <SidebarGroupLabel className="px-3 text-[9px] font-bold uppercase tracking-widest text-sidebar-foreground/35 mb-0.5">
            {group.label}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-1.5 gap-0.5">
              {group.items.map((item) => (
                <NavItemLink key={item.label} item={item} isActive={pathname === item.href} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  )
}
