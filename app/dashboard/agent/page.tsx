"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Users, CreditCard, Wallet, Award, FileCheck, Star, ArrowRight, TrendingUp, Home, Eye, CheckCircle, Calendar } from "lucide-react"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts"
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
    router.push(`/dashboard/agent?tab=${value}`, { scroll: false })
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
                const Icon = s.icon
                return (
                  <Card key={s.label} className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</p>
                          <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{s.value}</p>
                        </div>
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${statColors[i]}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
          }
        </div>
      )}

      {/* Section header — shown when on a specific tab */}
      {!isOverview && currentSection && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Award className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{currentSection.label}</h1>
            <p className="text-xs text-muted-foreground">Agent Panel › {currentSection.label}</p>
          </div>
          <div className="ml-auto">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => router.push('/dashboard/agent')}>
              ← Overview
            </Button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={handleTabChange}>


        <TabsContent value="leads">
          <Card>
            <div className="overflow-x-auto">
              <div className="md:hidden flex flex-col divide-y">
                {inquiriesLoading ? (
                  <div className="py-8 text-center text-muted-foreground">Loading leads...</div>
                ) : inquiries.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">No leads assigned.</div>
                ) : inquiries.map((lead: any) => (
                  <div key={lead.assignmentId} className="p-4 space-y-4">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-col">
                        <p className="font-medium">{lead.customer?.name}</p>
                        <p className="text-xs text-muted-foreground">{lead.customer?.email}</p>
                        <p className="text-xs text-muted-foreground">{lead.customer?.phone}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant="outline" className={`text-[10px] ${inquiryStatusColor[lead.inquiry?.leadStatus] || "bg-gray-100"}`}>
                          {lead.inquiry?.leadStatus || lead.inquiry?.status}
                        </Badge>
                        <Badge variant="outline" className={`text-[10px] ${
                          lead.inquiry?.priority === 'high' ? 'bg-red-100 text-red-700' :
                          lead.inquiry?.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {lead.inquiry?.priority || 'normal'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="bg-secondary/20 p-2 rounded-md">
                      <p className="text-xs text-muted-foreground mb-1">Property</p>
                      <p className="text-sm font-medium line-clamp-1">{lead.property?.title}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <p className="text-xs text-muted-foreground">
                        Assigned: {new Date(lead.assignedAt).toLocaleDateString()}
                      </p>
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" className="h-8 gap-1"
                          onClick={() => {
                            setSelectedInquiryId(lead.inquiry?.id);
                            setSelectedLeadStatus(lead.inquiry?.leadStatus || 'new');
                            setSelectedLeadPriority(lead.inquiry?.priority || 'normal');
                            setIsLeadModalOpen(true);
                          }}
                        >
                          Follow Up <ArrowRight className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 w-8 p-0"
                          onClick={() => {
                            setDetailLeadId(lead.inquiry?.id);
                            setIsDetailModalOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Table className="hidden md:table">
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[150px]">Client</TableHead>
                    <TableHead className="min-w-[150px]">Contact</TableHead>
                    <TableHead className="min-w-[200px]">Property</TableHead>
                    <TableHead className="min-w-[120px]">Lead Status</TableHead>
                    <TableHead className="min-w-[100px]">Priority</TableHead>
                    <TableHead className="min-w-[120px]">Assigned Date</TableHead>
                    <TableHead className="text-right min-w-[150px]">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inquiriesLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        Loading leads...
                      </TableCell>
                    </TableRow>
                  ) : inquiries.length > 0 ? (
                    inquiries.map((lead: any) => (
                      <TableRow key={lead.assignmentId}>
                        <TableCell className="font-medium">{lead.customer?.name}</TableCell>
                        <TableCell className="text-sm">
                          <div>{lead.customer?.email}</div>
                          <div className="text-xs text-muted-foreground">{lead.customer?.phone}</div>
                        </TableCell>
                        <TableCell className="text-sm max-w-[200px] truncate">{lead.property?.title}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={inquiryStatusColor[lead.inquiry?.leadStatus] || "bg-gray-100"}>
                            {lead.inquiry?.leadStatus || lead.inquiry?.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={
                            lead.inquiry?.priority === 'high' ? 'bg-red-100 text-red-700' :
                            lead.inquiry?.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }>
                            {lead.inquiry?.priority || 'normal'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{new Date(lead.assignedAt).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="gap-1"
                              onClick={() => {
                                setSelectedInquiryId(lead.inquiry?.id);
                                setSelectedLeadStatus(lead.inquiry?.leadStatus || 'new');
                                setSelectedLeadPriority(lead.inquiry?.priority || 'normal');
                                setIsLeadModalOpen(true);
                              }}
                            >
                              Follow Up <ArrowRight className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setDetailLeadId(lead.inquiry?.id);
                                setIsDetailModalOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No leads assigned.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground font-medium">Loading Agent Dashboard...</p>
        </div>
      </div>
    }>
      <AgentDashboardContent />
    </Suspense>
  )
}
