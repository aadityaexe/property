"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { MapPin, Clock, CheckCircle, AlertCircle, BadgeIndianRupee, Star, Calendar } from "lucide-react"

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

const statusColors: Record<string, string> = {
  in_progress: "bg-blue-100 text-blue-700 border-blue-300",
  assigned: "bg-purple-100 text-purple-700 border-purple-300",
  completed: "bg-green-100 text-green-700 border-green-300",
  cancelled: "bg-red-100 text-red-700 border-red-300",
}

function SurveyorDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const [activeTab, setActiveTab] = useState("tasks")

  const [dashData, setDashData] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (tabParam) {
      const validTabs = ["tasks", "earnings"]
      if (validTabs.includes(tabParam)) {
        setActiveTab(tabParam)
      }
    }
  }, [tabParam])

  async function load() {
    setLoading(true)
    const [dashRes, tasksRes] = await Promise.all([
      apiFetch("/api/v1/surveyor/dashboard"),
      apiFetch("/api/v1/surveyor/tasks?pageSize=50"),
    ])
    if (dashRes.success) setDashData(dashRes.data)
    if (tasksRes.success) setTasks(tasksRes.data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function updateTask(id: string, status: string) {
    await apiFetch(`/api/v1/surveyor/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    })
    load()
  }

  const isOverview = !tabParam

  const sectionTitles: Record<string, { label: string }> = {
    'tasks':    { label: 'My Tasks' },
    'earnings': { label: 'Earnings' },
  }
  const currentSection = sectionTitles[activeTab]

  const stats = [
    { label: "Active Tasks", value: dashData?.activeTasks ?? 0, icon: AlertCircle, color: "bg-blue-500/10 text-blue-600" },
    { label: "Completed", value: dashData?.completedTasks ?? 0, icon: CheckCircle, color: "bg-green-500/10 text-green-600" },
    { label: "Total Earned", value: `₹${(dashData?.totalEarned ?? 0).toLocaleString('en-IN')}`, icon: BadgeIndianRupee, color: "bg-violet-500/10 text-violet-600" },
    { label: "Avg Rating", value: dashData?.avgRating ? `${dashData.avgRating}/5` : "N/A", icon: Star, color: "bg-amber-500/10 text-amber-600" },
  ]

  return (
    <DashboardShell title="Surveyor Dashboard" description="Manage survey tasks and track earnings">
      {/* Stats — overview only */}
      {isOverview && (
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.label} className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</p>
                      {loading ? <div className="mt-1.5 h-7 w-20 rounded bg-muted animate-pulse" /> : <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{s.value}</p>}
                    </div>
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${s.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Section header — shown when on a specific tab */}
      {!isOverview && currentSection && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BadgeIndianRupee className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{currentSection.label}</h1>
            <p className="text-xs text-muted-foreground">Surveyor Dashboard › {currentSection.label}</p>
          </div>
          <div className="ml-auto">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => router.push('/dashboard/surveyor')}>
              ← Overview
            </Button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value)
        router.push(`/dashboard/surveyor?tab=${value}`, { scroll: false })
      }} className="space-y-4">
        {isOverview && (
          <TabsList>
            <TabsTrigger value="tasks">My Tasks</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
          </TabsList>
        )}

        <TabsContent value="tasks" className="space-y-4">
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>
          ) : tasks.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No tasks assigned yet.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <Card key={task.id} className="card-hover">
                  <CardContent className="p-4">
                    <div className="grid gap-4 md:grid-cols-5 md:items-center">
                      <div className="md:col-span-2">
                        <h3 className="font-semibold text-foreground">{task.property?.title ?? "Property Survey"}</h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3" /> {task.property?.location ?? "—"}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Type: {task.taskType ?? "Survey"}</p>
                      </div>
                      <Badge variant="outline" className={statusColors[task.status] ?? ""}>{task.status?.replace(/_/g, " ")}</Badge>
                      <div>
                        {task.scheduledAt && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" /> {new Date(task.scheduledAt).toLocaleDateString()}
                          </div>
                        )}
                        {task.compensation && <p className="text-sm font-medium mt-1">Rs.{task.compensation.toLocaleString()}</p>}
                      </div>
                      <div className="flex gap-2">
                        {task.status === "assigned" && (
                          <Button size="sm" onClick={() => updateTask(task.id, "in_progress")}>Start</Button>
                        )}
                        {task.status === "in_progress" && (
                          <Button size="sm" variant="outline" onClick={() => updateTask(task.id, "completed")}>Complete</Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="earnings">
            <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: "Total Earned", value: `₹${(dashData?.totalEarned ?? 0).toLocaleString('en-IN')}`, color: "bg-green-50 border-green-200 text-green-700" },
              { label: "Pending Payout", value: `₹${(dashData?.pendingEarnings ?? 0).toLocaleString('en-IN')}`, color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
              { label: "Total Tasks", value: dashData?.totalTasks ?? 0, color: "bg-blue-50 border-blue-200 text-blue-700" },
            ].map((e) => (
              <Card key={e.label} className={`border ${e.color}`}>
                <CardContent className="p-4">
                  {loading ? <Skeleton className="h-8 w-24" /> : <p className="text-2xl font-bold">{e.value}</p>}
                  <p className="text-sm mt-1">{e.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}

export default function SurveyorDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground font-medium">Loading Surveyor Dashboard...</p>
        </div>
      </div>
    }>
      <SurveyorDashboardContent />
    </Suspense>
  )
}
