"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, TrendingUp, Search, Plus, DollarSign, Zap, Phone, Mail, ArrowRight, BarChart3, ListFilter, Briefcase } from "lucide-react"
import Link from "next/link"
import { AnimatedSection, StaggerChildren } from "@/components/animated"
import { PipelineChart } from "@/components/crm/pipeline-chart"
import { DealsKanban } from "@/components/crm/deals-kanban"
import { ActivityFeed } from "@/components/crm/activity-feed"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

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

function CRMDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const [activeTab, setActiveTab] = useState("overview")

  const [deals, setDeals] = useState<any[]>([])
  const [contacts, setContacts] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [totalDeals, setTotalDeals] = useState(0)
  const [totalContacts, setTotalContacts] = useState(0)
  const [totalValue, setTotalValue] = useState(0)
  const [loading, setLoading] = useState(true)
  const [dealSearch, setDealSearch] = useState("")
  const [contactSearch, setContactSearch] = useState("")

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam)
    }
  }, [tabParam])

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [dealsRes, contactsRes, activitiesRes] = await Promise.all([
        apiFetch("/api/v1/crm/deals?pageSize=100"),
        apiFetch("/api/v1/crm/contacts?pageSize=100"),
        apiFetch("/api/v1/crm/activities?pageSize=50"),
      ])
      if (dealsRes.success) {
        setDeals(dealsRes.data)
        setTotalDeals(dealsRes.total ?? dealsRes.data.length)
        setTotalValue(dealsRes.totalValue ?? 0)
      }
      if (contactsRes.success) {
        setContacts(contactsRes.data)
        setTotalContacts(contactsRes.total ?? contactsRes.data.length)
      }
      if (activitiesRes.success) {
        setActivities(activitiesRes.data)
      }
      setLoading(false)
    }
    load()
  }, [])

  const filteredDeals = deals.filter((d) =>
    d.title?.toLowerCase().includes(dealSearch.toLowerCase()) ||
    d.contact?.name?.toLowerCase().includes(dealSearch.toLowerCase())
  )

  const filteredContacts = contacts.filter((c) =>
    c.name?.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.email?.toLowerCase().includes(contactSearch.toLowerCase())
  )

  const activeDeals = deals.filter((d) => d.stage !== "Closed Won" && d.stage !== "Closed Lost").length
  const wonDeals = deals.filter((d) => d.stage === "Closed Won").length
  const lostDeals = deals.filter((d) => d.stage === "Closed Lost").length
  const closedDeals = wonDeals + lostDeals
  const winRate = closedDeals > 0 ? Math.round((wonDeals / closedDeals) * 100) : 0

  const stats = [
    { label: "Total Pipeline", value: `Rs.${(totalValue / 1000000).toFixed(1)}M`, icon: DollarSign, color: "text-primary dark:text-emerald-400", bg: "bg-primary/10 dark:bg-emerald-400/10", trend: "+12%", gradient: "from-primary/10 to-primary/5" },
    { label: "Active Deals", value: activeDeals, icon: TrendingUp, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-400/10", trend: "+5%", gradient: "from-blue-500/10 to-blue-500/5" },
    { label: "Win Rate", value: `${winRate}%`, icon: Zap, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-400/10", trend: "+2%", gradient: "from-orange-500/10 to-orange-500/5" },
    { label: "Total Contacts", value: totalContacts, icon: Users, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-400/10", trend: "+8%", gradient: "from-purple-500/10 to-purple-500/5" },
  ]

  const isOverview = activeTab === "overview"
  const sectionTitles: Record<string, { label: string, icon: any }> = {
    'deals':    { label: 'All Deals', icon: DollarSign },
    'contacts': { label: 'Client Contacts', icon: Users },
  }
  const currentSection = sectionTitles[activeTab]

  return (
    <DashboardShell title="CRM Dashboard" description="Manage your sales pipeline, deals, and client relationships">
      {/* Stats — overview only */}
      {isOverview && (
        <StaggerChildren className="mb-6 grid gap-4 md:grid-cols-4" variant="fade-up" staggerMs={50}>
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.label} className={`group relative overflow-hidden border border-white/10 bg-gradient-to-br ${s.gradient} backdrop-blur-sm shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}>
                <div className="absolute inset-0 bg-white/40 dark:bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white/20 dark:bg-white/5 blur-xl group-hover:scale-150 transition-transform duration-500" />
                <CardContent className="p-4 relative z-10">
                  <div className="flex justify-between items-start mb-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm border border-white/20 transition-transform duration-300 group-hover:rotate-6 ${s.bg} bg-white dark:bg-zinc-900`}>
                      <Icon className={`h-5 w-5 ${s.color}`} />
                    </div>
                    {s.trend && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-700 dark:text-green-400">
                        {s.trend}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-black text-foreground tracking-tight drop-shadow-sm">
                    {loading ? (
                      <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-foreground/10" />
                    ) : (
                      s.value
                    )}
                  </p>
                  <p className="text-xs font-medium text-muted-foreground mt-1">{s.label}</p>
                </CardContent>
              </Card>
            )
          })}
        </StaggerChildren>
      )}

      {/* Section header — shown when on a specific tab */}
      {!isOverview && currentSection && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <currentSection.icon className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{currentSection.label}</h1>
            <p className="text-xs text-muted-foreground">CRM Dashboard › {currentSection.label}</p>
          </div>
          <div className="ml-auto">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => router.push('/dashboard/crm?tab=overview', { scroll: false })}>
              ← Overview
            </Button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value)
        router.push(`/dashboard/crm?tab=${value}`, { scroll: false })
      }} className="space-y-6">

        <TabsContent value="overview" className="space-y-6 animate-fade-in">
          <StaggerChildren className="grid grid-cols-1 lg:grid-cols-3 gap-6" variant="fade-up" staggerMs={75}>
            <Card className="lg:col-span-2 border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                  <BarChart3 className="h-4 w-4 text-primary" /> Pipeline Value by Stage
                </CardTitle>
                <CardDescription className="text-xs">Total monetary value of deals in each stage</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                {loading ? (
                  <Skeleton className="h-[300px] w-full rounded-xl" />
                ) : (
                  <PipelineChart deals={deals} />
                )}
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                  <TrendingUp className="h-4 w-4 text-primary" /> Recent Activity
                </CardTitle>
                <CardDescription className="text-xs">Latest CRM updates</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pt-6 overflow-hidden">
                <ActivityFeed activities={activities} />
              </CardContent>
            </Card>
          </StaggerChildren>
          
          <AnimatedSection delay={200} className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold tracking-tight text-foreground">Active Pipeline</h3>
              <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => router.push('/dashboard/crm?tab=deals', { scroll: false })}>View All</Button>
            </div>
            {loading ? (
              <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
            ) : (
              <DealsKanban deals={filteredDeals} />
            )}
          </AnimatedSection>
        </TabsContent>

        <TabsContent value="deals" className="space-y-4 animate-in fade-in-50">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search deals by title or contact..." className="pl-10" value={dealSearch} onChange={(e) => setDealSearch(e.target.value)} />
            </div>
            <Link href="/dashboard/crm/deals/new">
              <Button className="gap-2 w-full sm:w-auto"><Plus className="h-4 w-4" /> New Deal</Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
            </div>
          ) : (
            <DealsKanban deals={filteredDeals} />
          )}
        </TabsContent>

        <TabsContent value="contacts" className="space-y-4 animate-in fade-in-50">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search contacts by name, email, or phone..." className="pl-10" value={contactSearch} onChange={(e) => setContactSearch(e.target.value)} />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
          ) : filteredContacts.length === 0 ? (
            <Card className="border-0 shadow-sm bg-transparent">
              <CardContent className="py-16 flex flex-col items-center text-center text-muted-foreground">
                <Users className="h-12 w-12 mb-4 text-muted opacity-50" />
                <p className="text-lg font-medium text-foreground">No contacts found</p>
                <p className="text-sm">Try adjusting your search criteria.</p>
              </CardContent>
            </Card>
          ) : (
            <StaggerChildren className="grid gap-3 lg:grid-cols-2" variant="fade-up" staggerMs={75}>
              {filteredContacts.map((c) => (
                <Card key={c.id} className="group overflow-hidden border border-border/50 bg-card hover:bg-secondary/5 hover:border-primary/30 hover:shadow-md transition-all duration-300">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      <div className="flex-1 p-5 flex items-start gap-4">
                        <Avatar className="h-12 w-12 border-2 border-background shadow-sm ring-1 ring-border/50">
                          <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-bold text-lg">
                            {c.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <Link href={`/dashboard/crm/contacts/${c.id}`} className="font-semibold text-base text-foreground hover:text-primary transition-colors truncate">
                              {c.name}
                            </Link>
                            {c.interestLevel && (
                              <Badge variant={c.interestLevel === 'hot' ? 'destructive' : c.interestLevel === 'warm' ? 'default' : 'secondary'} className="capitalize shadow-sm text-[10px] h-5 px-1.5 shrink-0">
                                {c.interestLevel}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="grid gap-2 text-xs text-muted-foreground mt-2">
                            {c.email && (
                              <div className="flex items-center gap-2 truncate group/item hover:text-foreground transition-colors">
                                <div className="p-1 rounded bg-secondary/50 group-hover/item:bg-primary/10 group-hover/item:text-primary transition-colors">
                                  <Mail className="h-3 w-3" />
                                </div>
                                <span className="truncate">{c.email}</span>
                              </div>
                            )}
                            {c.phone && (
                              <div className="flex items-center gap-2 truncate group/item hover:text-foreground transition-colors">
                                <div className="p-1 rounded bg-secondary/50 group-hover/item:bg-primary/10 group-hover/item:text-primary transition-colors">
                                  <Phone className="h-3 w-3" />
                                </div>
                                <span>{c.phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex sm:flex-col border-t sm:border-t-0 sm:border-l border-border/50 bg-secondary/10">
                        <Link href={`/dashboard/crm/contacts/${c.id}`} className="flex-1 flex items-center justify-center p-3 sm:px-5 hover:bg-primary hover:text-primary-foreground transition-colors group/btn">
                          <span className="sr-only">View Details</span>
                          <ArrowRight className="h-4 w-4 sm:group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </StaggerChildren>
          )}
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}

export default function CRMDashboard() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <CRMDashboardContent />
    </Suspense>
  )
}
