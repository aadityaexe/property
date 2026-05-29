"use client"

import { useEffect, useState } from "react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, TrendingUp, Search, Plus, DollarSign, Zap, Phone, Mail } from "lucide-react"
import Link from "next/link"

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

const stageColors: Record<string, string> = {
  prospect: "bg-blue-100 text-blue-700 border-blue-300",
  qualification: "bg-purple-100 text-purple-700 border-purple-300",
  proposal: "bg-indigo-100 text-indigo-700 border-indigo-300",
  negotiation: "bg-yellow-100 text-yellow-700 border-yellow-300",
  closing: "bg-orange-100 text-orange-700 border-orange-300",
  won: "bg-green-100 text-green-700 border-green-300",
  lost: "bg-red-100 text-red-700 border-red-300",
}

export default function CRMDashboard() {
  const [deals, setDeals] = useState<any[]>([])
  const [contacts, setContacts] = useState<any[]>([])
  const [totalDeals, setTotalDeals] = useState(0)
  const [totalContacts, setTotalContacts] = useState(0)
  const [totalValue, setTotalValue] = useState(0)
  const [loading, setLoading] = useState(true)
  const [dealSearch, setDealSearch] = useState("")
  const [contactSearch, setContactSearch] = useState("")

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [dealsRes, contactsRes] = await Promise.all([
        apiFetch("/api/v1/crm/deals?pageSize=50"),
        apiFetch("/api/v1/crm/contacts?pageSize=50"),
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

  const stats = [
    { label: "Total Contacts", value: totalContacts, icon: Users, color: "text-blue-600" },
    { label: "Active Deals", value: activeDeals, icon: TrendingUp, color: "text-green-600" },
    { label: "Total Pipeline", value: `Rs.${(totalValue / 1000000).toFixed(1)}M`, icon: DollarSign, color: "text-purple-600" },
    { label: "Total Deals", value: totalDeals, icon: Zap, color: "text-orange-600" },
  ]

  return (
    <DashboardShell title="CRM Dashboard" description="Manage contacts, deals and relationships">
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="rounded-lg bg-muted p-3"><Icon className={`h-5 w-5 ${s.color}`} /></div>
                <div>
                  {loading ? <Skeleton className="h-6 w-12" /> : <p className="text-2xl font-bold">{s.value}</p>}
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Tabs defaultValue="deals" className="space-y-4">
        <TabsList>
          <TabsTrigger value="deals">Deals</TabsTrigger>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
        </TabsList>

        <TabsContent value="deals" className="space-y-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search deals..." className="pl-10" value={dealSearch} onChange={(e) => setDealSearch(e.target.value)} />
            </div>
            <Link href="/dashboard/crm/deals/new">
              <Button className="gap-2"><Plus className="h-4 w-4" /> New Deal</Button>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
          ) : filteredDeals.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No deals found.</CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto pb-4">
              {[
                { id: 'lead', title: 'Lead', stages: ['prospect', 'qualification'] },
                { id: 'active', title: 'Active', stages: ['proposal', 'negotiation'] },
                { id: 'closing', title: 'Closing', stages: ['closing'] },
                { id: 'closed', title: 'Closed', stages: ['won', 'lost'] },
              ].map((column) => {
                const columnDeals = filteredDeals.filter(d => column.stages.includes(d.stage))
                return (
                  <div key={column.id} className="flex flex-col gap-3 min-w-[280px] bg-secondary/30 p-3 rounded-xl border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-sm text-foreground">{column.title}</h3>
                      <Badge variant="secondary">{columnDeals.length}</Badge>
                    </div>
                    {columnDeals.map((deal) => (
                      <Card key={deal.id} className="cursor-pointer hover:border-primary transition-colors">
                        <CardContent className="p-4 flex flex-col gap-3">
                          <div>
                            <h4 className="font-semibold text-sm text-foreground">{deal.title}</h4>
                            <p className="text-xs text-muted-foreground">{deal.contact?.name ?? "No contact"}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className={`text-[10px] ${stageColors[deal.stage] ?? ""}`}>{deal.stage}</Badge>
                            <p className="font-semibold text-sm">Rs.{(deal.value ?? 0).toLocaleString()}</p>
                          </div>
                          <Link href={`/dashboard/crm/deals/${deal.id}`}>
                            <Button variant="outline" size="sm" className="w-full text-xs h-8">View Deal</Button>
                          </Link>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="contacts" className="space-y-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search contacts..." className="pl-10" value={contactSearch} onChange={(e) => setContactSearch(e.target.value)} />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
          ) : filteredContacts.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No contacts found.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {filteredContacts.map((c) => (
                <Card key={c.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-semibold text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{c.type ?? "contact"}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {c.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</span>}
                      {c.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>}
                    </div>
                    <Badge variant="secondary" className="capitalize">{c.status ?? "new"}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}
