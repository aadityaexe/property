"use client"

import { ThemeSpinner } from "@/components/ui/skeleton-loaders"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Users, CreditCard, Wallet, Award, FileCheck, Star, ArrowRight, TrendingUp, Home, Eye, CheckCircle, Calendar } from "lucide-react"
import { PremiumStatCard } from "@/components/dashboard/premium-stat-card"
import { useAgent } from "@/src/hooks/useAgent"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { AgentFollowUpsTab } from "@/components/agent/AgentFollowUpsTab"
import { AgentLeadsTab } from "@/components/agent/AgentLeadsTab"
import { LeadActionModal } from "@/components/agent/LeadActionModal"
import { AgentLeadDetailModal } from "@/components/agent/AgentLeadDetailModal"

// navItems removed — DashboardShell auto-generates role-based nav for 'agent'

const formatINR = (value: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)
}

const inquiryStatusColor: Record<string, string> = {
  new: "bg-blue-100 text-blue-700 border-blue-300",
  contacted: "bg-purple-100 text-purple-700 border-purple-300",
  qualified: "bg-indigo-100 text-indigo-700 border-indigo-300",
  proposal_sent: "bg-yellow-100 text-yellow-700 border-yellow-300",
  closed: "bg-green-100 text-green-700 border-green-300",
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

async function apiFetch(url: string, options?: RequestInit) {
  const token = getToken()
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  })
  return res.json()
}

function AgentDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")

  const {
    dashboardStats,
    statsLoading,
    getDashboardStats,
    inquiries,
    inquiriesLoading,
    getInquiries,
  } = useAgent()

  const [activeTab, setActiveTab] = useState("leads")
  const [loadedTabs, setLoadedTabs] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  // Lead Action Modal state
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false)
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | undefined>(undefined)
  const [selectedLeadStatus, setSelectedLeadStatus] = useState<string>('new')
  const [selectedLeadPriority, setSelectedLeadPriority] = useState<string>('normal')

  // Lead Detail Modal state
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [detailLeadId, setDetailLeadId] = useState<string | undefined>(undefined)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Sync tab from URL param on mount / URL change
  useEffect(() => {
    if (tabParam) {
      const valid = ["leads", "follow-ups"]
      if (valid.includes(tabParam)) setActiveTab(tabParam)
    }
  }, [tabParam])

  useEffect(() => {
    getDashboardStats()
  }, [getDashboardStats])

  useEffect(() => {
    if (activeTab === "leads" && !loadedTabs.includes("leads")) {
      getInquiries(1, 5)
      setLoadedTabs((prev) => [...prev, "leads"])
    }
  }, [activeTab, loadedTabs, getInquiries])

  function handleTabChange(value: string) {
    setActiveTab(value)
    router.replace(`/dashboard/agent?tab=${value}`, { scroll: false })
  }

  const isOverview = !tabParam

  const sectionTitles: Record<string, { label: string }> = {
    'leads':       { label: 'Assigned Leads' },
    'follow-ups':  { label: 'Follow-ups' },
  }
  const currentSection = sectionTitles[activeTab]

  const statColors = [
    "bg-primary/10 text-primary",
    "bg-emerald-500/10 text-emerald-600",
    "bg-sky-500/10 text-sky-600",
    "bg-violet-500/10 text-violet-600",
    "bg-orange-500/10 text-orange-600",
  ]

  const stats = dashboardStats ? [
    { label: "Active Listings", value: dashboardStats.activeListings, icon: Home },
    { label: "Pending Listings", value: dashboardStats.pendingListings, icon: TrendingUp },
  ] : []

  return (
    <DashboardShell title="Agent Panel">
      {/* Stats — overview only */}
      {isOverview && (
        <div className="mb-6 grid gap-4 md:grid-cols-5">
          {statsLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Card key={i} className="border-0 shadow-sm">
                  <CardContent className="p-5">
                    <div className="h-4 w-24 rounded bg-muted animate-pulse mb-3" />
                    <div className="h-7 w-16 rounded bg-muted animate-pulse" />
                  </CardContent>
                </Card>
              ))
            : stats.map((s, i) => {
                return (
                  <PremiumStatCard
                    key={s.label}
                    label={s.label}
                    value={s.value}
                    icon={s.icon}
                    colorClass={statColors[i] || statColors[0]}
                    loading={statsLoading}
                  />
                )
              })
          }
        </div>
      )}



      <Tabs value={activeTab} onValueChange={handleTabChange}>


        <TabsContent value="leads">
          <AgentLeadsTab 
            loading={inquiriesLoading} 
            inquiries={inquiries} 
            onRefresh={() => getInquiries(1, 5)} 
          />
        </TabsContent>

        <TabsContent value="follow-ups">
          <AgentFollowUpsTab />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <LeadActionModal 
        open={isLeadModalOpen}
        onOpenChange={(open) => {
          setIsLeadModalOpen(open);
          if (!open) setSelectedInquiryId(undefined);
        }}
        inquiryId={selectedInquiryId}
        currentStatus={selectedLeadStatus}
        currentPriority={selectedLeadPriority}
        onSuccess={() => getInquiries(1, 5)}
      />

      <AgentLeadDetailModal
        open={isDetailModalOpen}
        onOpenChange={(open) => {
          setIsDetailModalOpen(open);
          if (!open) setDetailLeadId(undefined);
        }}
        leadId={detailLeadId}
      />
    </DashboardShell>
  )
}

export default function AgentDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <AgentDashboardContent />
    </Suspense>
  )
}
