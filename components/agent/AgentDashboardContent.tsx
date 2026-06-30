"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Home, TrendingUp, Users, CheckCircle } from "lucide-react"
import { PremiumStatCard } from "@/components/dashboard/premium-stat-card"
import { useAgent } from "@/src/hooks/useAgent"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { AgentFollowUpsTab } from "@/components/agent/AgentFollowUpsTab"
import { AgentLeadsTab } from "@/components/agent/AgentLeadsTab"
import { LeadActionModal } from "@/components/agent/LeadActionModal"
import { AgentLeadDetailModal } from "@/components/agent/AgentLeadDetailModal"

export function AgentDashboardContent() {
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
    { label: "Total Leads", value: dashboardStats.totalLeads || 0, icon: Users },
    { label: "Deals in Progress", value: dashboardStats.dealsInProgress || 0, icon: TrendingUp },
    { label: "Deals Closed", value: dashboardStats.dealsClosed || 0, icon: CheckCircle },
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
