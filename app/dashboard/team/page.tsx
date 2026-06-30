"use client"

import { useAuth } from "@/lib/auth-context"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, FileText, CheckCircle, Clock, AlertTriangle, ShieldCheck, Mail, MapPin, Search, Building2 } from "lucide-react"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from "recharts"
import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"

function PropertiesGrid({ status }: { status: string }) {
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const res = await fetch(`/api/v1/properties?status=${status}&pageSize=50`)
        const json = await res.json()
        if (json.success) {
          setProperties(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch properties:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchProps()
  }, [status])

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1,2,3].map(i => (
          <div key={i} className="h-64 animate-pulse rounded-xl bg-muted/50" />
        ))}
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-muted-foreground">
        No {status} properties found.
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {properties.map(p => (
        <Card key={p.id} className="overflow-hidden border-0 shadow-sm transition-all hover:shadow-md group">
          <div className="relative h-48 w-full overflow-hidden bg-muted">
            <img 
              src={p.imageUrl || p.imageUrls?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=400'} 
              alt={p.title} 
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            <Badge className={`absolute top-3 right-3 ${status === 'pending' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-500 hover:bg-emerald-600'} text-white shadow-sm border-0`}>
              {status}
            </Badge>
          </div>
          <CardContent className="p-5">
            <h3 className="font-semibold text-lg line-clamp-1 mb-1 text-foreground">{p.title}</h3>
            <div className="flex items-center text-muted-foreground text-sm mb-4">
              <MapPin className="h-3.5 w-3.5 mr-1 shrink-0" />
              <span className="line-clamp-1">{p.location}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Price</p>
                <p className="font-bold text-primary">₹{(p.price || 0).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Type</p>
                <p className="font-medium text-sm capitalize">{p.listingType || p.purpose || 'Property'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function TeamDashboardContent() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab") || "dashboard"
  const [activeTab, setActiveTab] = useState(tabParam)

  useEffect(() => {
    setActiveTab(tabParam)
  }, [tabParam])

  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('/api/v1/admin/dashboard', {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        });
        const json = await res.json();
        if (json.success) {
          setStats(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch team dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [])

  // Map backend growthData to chart data
  const chartData = stats?.growthData?.map((g: any) => ({
    name: g.month,
    tasks: g.users + g.listings, // Aggregated proxy for "operations activity"
  })) || [];

  return (
    <DashboardShell title="Team Operations">
      <Tabs value={activeTab} onValueChange={(v) => {
        setActiveTab(v)
        router.replace(`/dashboard/team?tab=${v}`, { scroll: false })
      }} className="space-y-6">
        
        {/* We hide the tabs list visually since we are using the sidebar to navigate, but it handles state */}
        <div className="hidden">
          <TabsList>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="properties">Properties</TabsTrigger>
            <TabsTrigger value="listings">Listings</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="dashboard" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Welcome back, {user?.name || 'Team Member'} 👋</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Here's an overview of the platform operations and recent activity.
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Pending Documents", value: stats?.pendingDocuments ?? 0, icon: FileText, color: "bg-blue-500/10 text-blue-600" },
              { label: "Active Listings", value: stats?.activeListings ?? 0, icon: Users, color: "bg-emerald-500/10 text-emerald-600" },
              { label: "New Inquiries", value: stats?.newInquiries ?? 0, icon: Mail, color: "bg-orange-500/10 text-orange-600" },
              { label: "Pending Properties", value: stats?.pendingProperties ?? 0, icon: ShieldCheck, color: "bg-purple-500/10 text-purple-600" },
            ].map((stat, i) => {
              const Icon = stat.icon
              return (
                <Card key={i} className={`border-0 shadow-sm transition-all duration-300 hover:shadow-md ${loading ? 'animate-pulse' : ''}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{stat.label}</p>
                        <h3 className="text-2xl font-bold">{loading ? "—" : stat.value}</h3>
                      </div>
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Main Chart */}
            <Card className="md:col-span-2 border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Monthly Operations Activity</CardTitle>
                <CardDescription>Aggregate growth of users and listings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  {loading ? (
                    <div className="flex h-full w-full items-center justify-center rounded-md bg-muted/20">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                  ) : chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                          itemStyle={{ color: 'hsl(var(--foreground))', fontSize: '14px', fontWeight: 500 }}
                        />
                        <Area type="monotone" dataKey="tasks" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorTasks)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-md bg-muted/20 text-muted-foreground text-sm">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity Feed */}
            <Card className="border-0 shadow-sm flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg font-semibold">Pending Properties</CardTitle>
                  <CardDescription>Recently added</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="h-8 text-xs text-primary" onClick={() => router.replace('/dashboard/team?tab=properties', { scroll: false })}>
                  View all
                </Button>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                <div className="space-y-6 pt-4">
                  {loading ? (
                    <div className="space-y-4">
                      <div className="h-10 w-full animate-pulse rounded bg-muted"></div>
                      <div className="h-10 w-full animate-pulse rounded bg-muted"></div>
                      <div className="h-10 w-full animate-pulse rounded bg-muted"></div>
                    </div>
                  ) : stats?.pendingPropertiesList?.length > 0 ? (
                    stats.pendingPropertiesList.slice(0, 4).map((prop: any, i: number) => (
                      <div key={prop.id || i} className="flex items-start gap-4">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/10">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium leading-none line-clamp-1">{prop.title}</p>
                          <p className="text-xs text-muted-foreground">{new Date(prop.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-muted-foreground text-center py-8">No pending properties.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="properties" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Pending Properties</h1>
            <p className="text-sm text-muted-foreground mt-1">Review and approve properties submitted by sellers.</p>
          </div>
          <PropertiesGrid status="pending" />
        </TabsContent>

        <TabsContent value="listings" className="mt-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Active Listings</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage all currently approved and live property listings.</p>
          </div>
          <PropertiesGrid status="approved" />
        </TabsContent>

      </Tabs>
    </DashboardShell>
  )
}

export default function TeamDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <TeamDashboardContent />
    </Suspense>
  )
}
