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
      const [dealsRes, contactsRes] = await Promise.all([
        apiFetch("/api/v1/crm/deals?pageSize=100"),
        apiFetch("/api/v1/crm/contacts?pageSize=100"),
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

  const activeDeals = deals.filter((d) => d.stage !== "won" && d.stage !== "lost").length
  const wonDeals = deals.filter((d) => d.stage === "won").length

  const stats = [
    { label: "Total Pipeline", value: `Rs.${(totalValue / 1000000).toFixed(1)}M`, icon: DollarSign, color: "text-primary", bg: "bg-primary/10" },
    { label: "Active Deals", value: activeDeals, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Deals Won", value: wonDeals, icon: Zap, color: "text-green-600", bg: "bg-green-100" },
    { label: "Total Contacts", value: totalContacts, icon: Users, color: "text-purple-600", bg: "bg-purple-100" },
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
              <Card key={s.label} className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`rounded-xl p-3 transition-transform duration-200 group-hover:scale-110 ${s.bg}`}>
                    <Icon className={`h-6 w-6 ${s.color}`} />
                  </div>
                  <div>
                    {loading ? <div className="mt-1.5 h-7 w-20 rounded bg-muted animate-pulse mb-1" /> : <p className="text-2xl font-bold tracking-tight text-foreground">{s.value}</p>}
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</p>
                  </div>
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
              <CardContent className="flex-1 flex items-center justify-center text-center text-sm text-muted-foreground pt-6">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-secondary/50 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="max-w-[200px]">Activity timeline will be integrated here shortly.</p>
                </div>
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
                <Card key={c.id} className="group hover:border-primary/50 hover:shadow-md transition-all duration-200">
                  <CardContent className="flex items-center justify-between p-5">
                    <div className="flex gap-4 items-center">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-bold">
                        {c.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="space-y-1">
                        <Link href={`/dashboard/crm/contacts/${c.id}`} className="font-semibold text-foreground hover:text-primary transition-colors hover:underline decoration-primary/50 underline-offset-4">
                          {c.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          {c.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</span>}
                          {c.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex gap-2">
                        {c.interestLevel && (
                          <Badge variant={c.interestLevel === 'hot' ? 'destructive' : c.interestLevel === 'warm' ? 'default' : 'secondary'} className="capitalize shadow-sm">
                            {c.interestLevel}
                          </Badge>
                        )}
                        <Badge variant="outline" className="capitalize bg-background">{c.status ?? "new"}</Badge>
                      </div>
                      <Link href={`/dashboard/crm/contacts/${c.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                          Details <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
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
