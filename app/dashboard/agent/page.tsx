"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Users, CreditCard, Wallet, Award, FileCheck, Star, ArrowRight, TrendingUp, Home, Eye, CheckCircle } from "lucide-react"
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

const commissionStatusColor: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-300",
  approved: "bg-blue-100 text-blue-700 border-blue-300",
  paid: "bg-green-100 text-green-700 border-green-300",
}

const performanceData = [
  { month: "Jan", sales: 4, commissions: 45000, leads: 10 },
  { month: "Feb", sales: 6, commissions: 78000, leads: 15 },
  { month: "Mar", sales: 5, commissions: 60000, leads: 12 },
  { month: "Apr", sales: 8, commissions: 110000, leads: 18 },
  { month: "May", sales: 7, commissions: 95000, leads: 16 },
  { month: "Jun", sales: 9, commissions: 162000, leads: 22 },
];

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

async function requestCommissionPayout(amount: number, notes: string) {
  const res = await apiFetch("/api/v1/agent/commissions/payout", {
    method: "POST",
    body: JSON.stringify({ amount, notes }),
  })
  if (!res.success) {
    throw new Error(res.message || "Payout request failed")
  }
  return res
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
    commissions,
    commissionsLoading,
    getCommissions,
    totalCommissionAmount,
  } = useAgent()

  const [activeTab, setActiveTab] = useState("leads")
  const [loadedTabs, setLoadedTabs] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)
  
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Sync tab from URL param on mount / URL change
  useEffect(() => {
    if (tabParam) {
      const valid = ["leads", "commission", "wallet", "kyc", "performance"]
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
    } else if ((activeTab === "commission" || activeTab === "wallet") && !loadedTabs.includes("commission")) {
      getCommissions(1, 5)
      setLoadedTabs((prev) => [...prev, "commission"])
    }
  }, [activeTab, loadedTabs, getInquiries, getCommissions])

  function handleTabChange(value: string) {
    setActiveTab(value)
    router.push(`/dashboard/agent?tab=${value}`, { scroll: false })
  }

  const isOverview = !tabParam

  const sectionTitles: Record<string, { label: string }> = {
    'leads':       { label: 'Leads' },
    'commission':  { label: 'Commission' },
    'wallet':      { label: 'Wallet' },
    'kyc':         { label: 'KYC' },
    'performance': { label: 'Performance' },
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
    { label: "Total Commission", value: formatINR(dashboardStats.commissionEarned), icon: CreditCard },
    { label: "Month Revenue", value: formatINR(dashboardStats.monthlyRevenue), icon: Wallet },
    { label: "Conversion Rate", value: `${dashboardStats.conversionRate}%`, icon: Award },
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inquiriesLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading inquiries...
                    </TableCell>
                  </TableRow>
                ) : inquiries.length > 0 ? (
                  inquiries.map((inquiry) => (
                    <TableRow key={inquiry.id}>
                      <TableCell className="font-medium">{inquiry.clientName}</TableCell>
                      <TableCell className="text-sm">{inquiry.clientEmail}</TableCell>
                      <TableCell className="text-sm">{inquiry.listingTitle}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={inquiryStatusColor[inquiry.status] || "bg-gray-100"}>
                          {inquiry.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          inquiry.priority === 'high' ? 'bg-red-100 text-red-700' :
                          inquiry.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }>
                          {inquiry.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{new Date(inquiry.inquiryDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" className="gap-1">
                          Follow Up <ArrowRight className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No inquiries yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="commission">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Property</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sale Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissionsLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Loading commissions...
                    </TableCell>
                  </TableRow>
                ) : commissions.length > 0 ? (
                  commissions.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.listingTitle}</TableCell>
                      <TableCell className="font-semibold text-primary">{formatINR(c.amount)}</TableCell>
                      <TableCell>{c.commissionRate}%</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={commissionStatusColor[c.status] || "bg-gray-100"}>
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(c.soldDate).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No commissions yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="wallet">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-6">
              {/* Virtual Wallet Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-xl min-h-[200px] flex flex-col justify-between">
                {/* Card background glowing circles */}
                <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-primary/20 blur-2xl" />
                <div className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-emerald-500/10 blur-2xl" />
                
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Agent Commissions Wallet</p>
                    <p className="text-3xl font-extrabold tracking-tight mt-1.5">{formatINR(totalCommissionAmount)}</p>
                  </div>
                  {/* Microchip icon */}
                  <div className="h-9 w-12 rounded-lg bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center p-1.5 shrink-0">
                    <div className="grid grid-cols-3 gap-0.5 w-full h-full border border-yellow-500/30 rounded-sm" />
                  </div>
                </div>

                <div>
                  <p className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">Linked Settlement Account</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="font-mono text-sm tracking-widest">XXXX XXXX XXXX 8872</p>
                    <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Active</p>
                  </div>
                </div>
              </div>

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Commission Summary</CardTitle></CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Pending Clearance</span>
                    <span className="font-medium text-amber-600">{formatINR(dashboardStats?.pendingCommission || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground font-semibold text-foreground">Available for Payout</span>
                    <span className="font-bold text-foreground">{formatINR(totalCommissionAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Lifetime Earnings</span>
                    <span className="font-medium text-primary">{formatINR(dashboardStats?.totalRevenue || 0)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle className="text-sm font-semibold">Withdrawal Request</CardTitle></CardHeader>
              <CardContent>
                <form className="flex flex-col gap-4" onSubmit={async (e) => {
                  e.preventDefault()
                  if (!withdrawAmount || Number(withdrawAmount) <= 0) return
                  if (Number(withdrawAmount) > totalCommissionAmount) {
                    toast.error("Insufficient balance for withdrawal.")
                    return
                  }
                  setWithdrawing(true)
                  try {
                    await requestCommissionPayout(Number(withdrawAmount), "Payout request from wallet page.")
                    toast.success(`Withdrawal request for ${formatINR(Number(withdrawAmount))} submitted!`)
                    setWithdrawAmount("")
                  } catch (err: any) {
                    toast.error(err?.message || "Failed to submit withdrawal request.")
                  } finally {
                    setWithdrawing(false)
                  }
                }}>
                  <div className="flex flex-col gap-2">
                    <Label>Amount (INR) *</Label>
                    <Input type="number" placeholder="Enter amount to withdraw" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Settlement Type</Label>
                    <Input placeholder="Direct Bank Deposit (IMPS/NEFT)" disabled />
                  </div>
                  <Button className="w-full" type="submit" disabled={withdrawing || !withdrawAmount}>
                    {withdrawing ? "Processing Request..." : "Request Withdrawal"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="kyc">
          <Card className="mx-auto max-w-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                KYC Verification
                <Badge className="gap-1 bg-primary text-primary-foreground">
                  <CheckCircle className="h-3 w-3" /> Verified
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Aadhaar Card</Label>
                <Input type="file" />
                <Badge variant="secondary" className="w-fit">Uploaded</Badge>
              </div>
              <div className="flex flex-col gap-2">
                <Label>PAN Card</Label>
                <Input type="file" />
                <Badge variant="secondary" className="w-fit">Uploaded</Badge>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Photo</Label>
                <Input type="file" accept="image/*" />
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-4">
                <Award className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Certification Badge</p>
                  <p className="text-xs text-muted-foreground">You are a Raj Certified Agent</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Historical Performance Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                <TrendingUp className="h-4 w-4 text-primary" /> Earnings & Leads Growth
              </CardTitle>
              <p className="text-xs text-muted-foreground">Commission earnings and lead acquisition progress (past 6 months)</p>
            </CardHeader>
            <CardContent className="h-64">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCommissions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary, #1a7a4f)" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="var(--color-primary, #1a7a4f)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#888' }} />
                    <YAxis tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#888' }} />
                    <Tooltip formatter={(val) => typeof val === 'number' ? `₹${val.toLocaleString('en-IN')}` : val} contentStyle={{ borderRadius: 8, border: '1px solid #eee', fontSize: 12 }} />
                    <Legend verticalAlign="top" height={36} iconType="circle" style={{ fontSize: 11 }} />
                    <Area name="Commissions Earned (INR)" type="monotone" dataKey="commissions" stroke="var(--color-primary, #1a7a4f)" fillOpacity={1} fill="url(#colorCommissions)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Performance Score</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-center">
                  <div className="flex h-32 w-32 items-center justify-center rounded-full border-8 border-primary/20">
                    <span className="text-3xl font-bold text-primary">92</span>
                  </div>
                </div>
                {[
                  { metric: "Lead Conversion", score: 88 },
                  { metric: "Response Time", score: 95 },
                  { metric: "Customer Rating", score: 90 },
                  { metric: "Deal Closure", score: 85 },
                ].map((m) => (
                  <div key={m.metric}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{m.metric}</span>
                      <span className="font-medium">{m.score}%</span>
                    </div>
                    <Progress value={m.score} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Monthly Summary</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-4">
                {[
                  { label: "Leads Assigned", value: "12" },
                  { label: "Leads Converted", value: "8" },
                  { label: "Visits Conducted", value: "15" },
                  { label: "Revenue Generated", value: formatINR(1250000) },
                  { label: "Commission Earned", value: formatINR(162000) },
                  { label: "Customer Feedback", value: "4.8 / 5" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span className="text-sm font-semibold text-foreground">{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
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
