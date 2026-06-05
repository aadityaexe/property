"use client"

import React from "react"

import Link from "next/link"
import Image from "next/image"
import logo from "@/images/logo.jpeg"
import { usePathname, useSearchParams } from "next/navigation"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { LucideIcon } from "lucide-react"

// ── Types ─────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  badge?: number
}

interface NavGroup {
  label: string
  items: NavItem[]
}

interface DashboardShellProps {
  children: React.ReactNode
  navItems?: NavItem[]       // Legacy flat override (still supported)
  navGroups?: NavGroup[]     // New grouped override
  title: string
  description?: string
}

// ── Role-based grouped nav definitions ───────────────────────────────────────

function getNavGroups(role: string): NavGroup[] {
  switch (role) {
    case 'admin':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/admin", icon: Home },
          ],
        },
        {
          label: "Management",
          items: [
            { label: "User Management", href: "/dashboard/admin?tab=users", icon: Users },
            { label: "Properties", href: "/dashboard/admin?tab=properties", icon: Building2 },
            { label: "Leads Pipeline", href: "/dashboard/admin?tab=leads", icon: Inbox },
            { label: "Lead Assignment", href: "/dashboard/admin?tab=assignments", icon: Users },
            { label: "Tours", href: "/dashboard/admin?tab=tours", icon: Calendar },
            { label: "Surveys", href: "/dashboard/admin?tab=surveys", icon: ClipboardList },
            { label: "Govt Requests", href: "/dashboard/admin?tab=govt-requests", icon: FileCheck },
            { label: "Verification Documents", href: "/dashboard/documents", icon: BookOpen },
          ],
        },
        {
          label: "Content",
          items: [
            { label: "Services", href: "/dashboard/admin?tab=services", icon: Briefcase },
            { label: "Govt Services", href: "/dashboard/admin?tab=govt-services", icon: Landmark },
            { label: "Blog", href: "/dashboard/admin?tab=blog", icon: BookOpen },
            { label: "Testimonials", href: "/dashboard/admin?tab=testimonials", icon: MessageCircle },
            { label: "How It Works", href: "/dashboard/admin?tab=how-it-works", icon: HelpCircle },
          ],
        },
        {
          label: "Communication",
          items: [
            { label: "Callback & Contacts", href: "/dashboard/admin?tab=contacts", icon: Phone },
            { label: "Send Notification", href: "/dashboard/admin?tab=notifications", icon: Bell },
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
        {
          label: "System Settings",
          items: [
            { label: "Team Permissions", href: "/dashboard/admin?tab=permissions", icon: Users },
            { label: "Audit Logs", href: "/dashboard/admin?tab=audit-logs", icon: ClipboardList },
          ],
        },
      ]

    case 'agent':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/agent", icon: Home },
          ],
        },
        {
          label: "Work",
          items: [
            { label: "Assigned Leads", href: "/dashboard/agent?tab=leads", icon: Users },
            { label: "Follow-ups", href: "/dashboard/agent?tab=follow-ups", icon: Calendar },
            { label: "Listings", href: "/dashboard/agent/listings", icon: Building2 },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'surveyor':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/surveyor", icon: Home },
          ],
        },
        {
          label: "Tasks & Earnings",
          items: [
            { label: "My Tasks", href: "/dashboard/surveyor?tab=tasks", icon: ClipboardList },
            { label: "Earnings", href: "/dashboard/surveyor?tab=earnings", icon: BadgeIndianRupee },
            { label: "Documents", href: "/dashboard/documents", icon: BookOpen },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'government':
    case 'govt-partner':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/government", icon: Home },
          ],
        },
        {
          label: "Work Requests",
          items: [
            { label: "Assigned Requests", href: "/dashboard/government?tab=assigned-requests", icon: ClipboardList },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'team':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/admin", icon: Home },
          ],
        },
        {
          label: "Operations",
          items: [
            { label: "Documents", href: "/dashboard/documents", icon: BookOpen },
          ],
        },
        {
          label: "Communication",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    default: // 'user' role — sees both buyer + seller sections
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/user", icon: Home },
          ],
        },
        {
          label: "As Buyer",
          items: [
            { label: "Saved", href: "/dashboard/user?tab=saved", icon: Heart },
            { label: "My Inquiries", href: "/dashboard/user?tab=sent-inquiries", icon: Send },
          ],
        },
        {
          label: "As Seller",
          items: [
            { label: "My Listings", href: "/dashboard/user?tab=properties", icon: Building2 },
            { label: "Incoming", href: "/dashboard/user?tab=incoming-inquiries", icon: Inbox },
          ],
        },
        {
          label: "Bookings",
          items: [
            { label: "Tour Bookings", href: "/dashboard/user?tab=tours", icon: Calendar },
          ],
        },
        {
          label: "Services",
          items: [
            { label: "Govt Services", href: "/dashboard/user?tab=govt-requests", icon: FileCheck },
          ],
        },
        {
          label: "Account",
          items: [
            { label: "Notifications", href: "/dashboard/user?tab=notifications", icon: Bell },
            { label: "Profile", href: "/dashboard/user?tab=profile", icon: UserCircle },
            { label: "Activity", href: "/dashboard/user?tab=activity", icon: Activity },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]
  }
}

// ── Shell component ───────────────────────────────────────────────────────────

export function DashboardShell({ children, navItems = [], navGroups, title, description }: DashboardShellProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [notifications, setNotifications] = React.useState<any[]>([])

  React.useEffect(() => {
    if (!user) return;

    const cacheKey = `notifications_${user.id}`;
    const cacheTimeKey = `notifications_time_${user.id}`;
    const cachedData = sessionStorage.getItem(cacheKey);
    const cachedTime = sessionStorage.getItem(cacheTimeKey);

    const now = Date.now();
    if (cachedData && cachedTime && now - parseInt(cachedTime, 10) < 30000) {
      try {
        setNotifications(JSON.parse(cachedData));
        return;
      } catch (e) {}
    }

    async function fetchNotifications() {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        const res = await fetch('/api/v1/notifications', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setNotifications(json.data);
            sessionStorage.setItem(cacheKey, JSON.stringify(json.data));
            sessionStorage.setItem(cacheTimeKey, now.toString());
          }
        }
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    }
    fetchNotifications();
  }, [user]);

  const markAsRead = React.useCallback(async (id: string) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch('/api/v1/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ id, read: true })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const updated = notifications.map((n) => n.id === id ? { ...n, read: true } : n);
          setNotifications(updated);
          if (user) {
            sessionStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
          }
        }
      }
    } catch (e) {
      console.error('Failed to mark notification as read', e);
    }
  }, [notifications, user]);

  const markAllAsRead = React.useCallback(async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch('/api/v1/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ id: 'all', read: true })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const updated = notifications.map((n) => ({ ...n, isRead: true }));
          setNotifications(updated);
          if (user) {
            sessionStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
          }
        }
      }
    } catch (e) {
      console.error('Failed to mark all notifications as read', e);
    }
  }, [notifications, user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length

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
              <Image src={logo} alt="Raj Real Estate Logo" width={36} height={36} className="object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-black uppercase tracking-wider text-sidebar-foreground leading-none">Raj Real Estate</span>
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
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card/90 px-3 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <SidebarTrigger className="h-8 w-8 shrink-0" />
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-8 w-8">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary"></span>
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 sm:w-80 p-2 space-y-1">
                <div className="flex items-center justify-between px-2 py-1.5 border-b border-border">
                  <span className="text-xs font-semibold text-foreground">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        markAllAsRead();
                      }}
                      className="text-[10px] text-primary hover:underline font-medium cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto space-y-1 pt-1">
                  {notifications.length === 0 ? (
                    <div className="text-xs text-muted-foreground text-center py-6">No notifications</div>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <DropdownMenuItem
                        key={n.id}
                        onSelect={(e) => {
                          e.preventDefault();
                          if (!n.isRead) markAsRead(n.id);
                        }}
                        className={`flex flex-col items-start gap-1 p-2.5 rounded-lg cursor-pointer transition-colors relative ${
                          !n.isRead ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-secondary/40"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 w-full">
                          {!n.isRead && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          )}
                          <span className={`text-xs ${!n.isRead ? "font-bold text-foreground" : "font-semibold text-muted-foreground"}`}>{n.title}</span>
                        </div>
                        <span className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed pl-3">{n.message}</span>
                        <span className="text-[9px] text-muted-foreground/50 mt-1 pl-3">{new Date(n.createdAt).toLocaleDateString()}</span>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="border-t border-border pt-1 mt-1">
                    <DropdownMenuItem asChild>
                      <Link
                        href={user?.role === 'admin' ? '/dashboard/admin?tab=notifications' : '/dashboard/user?tab=notifications'}
                        className="text-[11px] text-primary font-medium text-center w-full flex justify-center py-1.5 hover:underline"
                      >
                        View all notifications →
                      </Link>
                    </DropdownMenuItem>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="h-4 w-px bg-border mx-0.5 sm:mx-1" />
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-3 sm:p-4 lg:p-6 bg-background/95">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

// ── Helper to redirect to the correct dashboard based on role ─────────────────

export function getDashboardPath(role: UserRole): string {
  const paths: Record<UserRole, string> = {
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
  }
  return paths[role] || "/"
}

// ── Shared nav item renderer ──────────────────────────────────────────────────

function NavItemLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <SidebarMenuItem key={item.label}>
      <SidebarMenuButton asChild isActive={isActive}>
        <Link
          href={item.href}
          className={`group/item relative flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
            isActive
              ? "bg-primary/10 text-primary font-semibold"
              : "text-sidebar-foreground/70 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
          }`}
        >
          <item.icon className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover/item:scale-110 ${
            isActive ? "text-primary" : "text-sidebar-foreground/50 group-hover/item:text-sidebar-foreground"
          }`} />
          <span className="text-xs">{item.label}</span>
          {isActive && (
            <span className="absolute right-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-l-md bg-primary shadow-[0_0_8px_var(--primary)]" />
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
