"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Clock, CheckCircle, AlertCircle, BadgeIndianRupee, Star, Calendar, Upload, ArrowRight, UserCircle } from "lucide-react"
import { toast } from "sonner"
import { AnimatedSection, StaggerChildren } from "@/components/animated"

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
  const [taskFilter, setTaskFilter] = useState("all") // all, pending, completed

  const [dashData, setDashData] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Upload state
  const [uploadTask, setUploadTask] = useState<any>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadTitle, setUploadTitle] = useState("")
  const [uploadType, setUploadType] = useState("survey_report")
  const [uploading, setUploading] = useState(false)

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

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!uploadFile || !uploadTask) return
    setUploading(true)

    try {
      // 1. Upload file
      const formData = new FormData()
      formData.append("file", uploadFile)
      formData.append("folder", "documents")

      const token = getToken()
      const uploadRes = await fetch("/api/v1/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      const uploadJson = await uploadRes.json()

      if (!uploadJson.success) {
        throw new Error(uploadJson.message || "Upload failed")
      }

      // 2. Create document record
      const docRes = await apiFetch("/api/v1/documents", {
        method: "POST",
        body: JSON.stringify({
          title: uploadTitle || `${uploadType.replace('_', ' ')} - ${uploadTask.property?.title || "Property"}`,
          url: uploadJson.data.url,
          type: uploadType,
          propertyId: uploadTask.propertyId,
        }),
      })

      if (docRes.success) {
        toast.success("Document uploaded successfully")
        setUploadTask(null)
        setUploadFile(null)
        setUploadTitle("")
        setUploadType("survey_report")
      } else {
        throw new Error(docRes.message || "Failed to save document record")
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to upload document")
    } finally {
      setUploading(false)
    }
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
        <StaggerChildren className="mb-6 grid gap-4 md:grid-cols-4" variant="fade-up" staggerMs={50}>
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
        </StaggerChildren>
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


        <TabsContent value="tasks" className="space-y-4 animate-fade-in">
          <div className="flex gap-2 mb-4">
            {['all', 'assigned', 'in_progress', 'completed'].map(f => (
              <Button key={f} size="sm" variant={taskFilter === f ? 'default' : 'outline'} onClick={() => setTaskFilter(f)} className="h-8 text-xs capitalize">
                {f.replace('_', ' ')}
              </Button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>
          ) : tasks.filter(t => taskFilter === 'all' || t.status === taskFilter).length === 0 ? (
            <Card className="border-0 shadow-sm"><CardContent className="py-12 flex flex-col items-center text-center text-muted-foreground">
              <AlertCircle className="h-8 w-8 mb-2 opacity-50" />
              <p>No tasks found for this filter.</p>
            </CardContent></Card>
          ) : (
            <StaggerChildren className="space-y-3" variant="fade-up" staggerMs={75}>
              {tasks.filter(t => taskFilter === 'all' || t.status === taskFilter).map((task) => (
                <Card key={task.id} className="group border-0 shadow-sm transition-all duration-200 hover:shadow-md">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between md:justify-start gap-3 mb-1">
                          <h3 className="font-semibold text-foreground truncate">{task.property?.title ?? "Property Survey"}</h3>
                          <Badge variant="outline" className={`${statusColors[task.status] ?? ""} capitalize`}>{task.status?.replace(/_/g, " ")}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5 flex-wrap">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {task.property?.location ?? "—"}</span>
                          {task.taskType && <span className="flex items-center gap-1">Type: {task.taskType}</span>}
                          {task.scheduledAt && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {new Date(task.scheduledAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        {task.property?.owner && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2 bg-secondary/30 p-1.5 rounded-md w-fit">
                            <UserCircle className="h-3.5 w-3.5" />
                            <span>Owner: {task.property.owner.firstName} {task.property.owner.lastName} ({task.property.owner.phone || task.property.owner.email})</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2 md:justify-end border-t md:border-t-0 pt-3 md:pt-0">
                        {task.propertyId && (
                          <Button size="sm" variant="ghost" className="h-8 text-xs gap-1 hover:bg-primary/10 hover:text-primary" onClick={() => router.push(`/properties/${task.propertyId}`)}>
                            View Property <ArrowRight className="h-3 w-3" />
                          </Button>
                        )}
                        {task.status === "assigned" && (
                          <Button size="sm" className="h-8 text-xs" onClick={() => updateTask(task.id, "in_progress")}>Start Task</Button>
                        )}
                        {task.status === "in_progress" && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={() => setUploadTask(task)}>
                              <Upload className="h-3.5 w-3.5" /> Upload Report
                            </Button>
                            <Button size="sm" className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700" onClick={() => updateTask(task.id, "completed")}>Mark Complete</Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </StaggerChildren>
          )}
        </TabsContent>

        <TabsContent value="earnings" className="animate-fade-in">
          <div className="space-y-6">
            {/* Summary Cards */}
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

            {/* Earnings History — completed tasks */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <p className="text-sm font-semibold">Completed Task Earnings</p>
                  <Badge variant="secondary" className="text-xs">{tasks.filter(t => t.status === 'completed').length} tasks</Badge>
                </div>
                {loading ? (
                  <div className="space-y-3 p-4">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
                ) : tasks.filter(t => t.status === 'completed').length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">No completed tasks yet.</div>
                ) : (
                  <div className="divide-y">
                    {tasks.filter(t => t.status === 'completed').map((task) => (
                      <div key={task.id} className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">{task.property?.title ?? "Property Survey"}</p>
                          <p className="text-xs text-muted-foreground">{task.property?.location ?? "—"} · {task.taskType ?? "Survey"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-green-600">₹{(task.compensation ?? 0).toLocaleString('en-IN')}</p>
                          {task.scheduledAt && <p className="text-xs text-muted-foreground">{new Date(task.scheduledAt).toLocaleDateString('en-IN')}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payout Request Form */}
            {(dashData?.pendingEarnings ?? 0) > 0 && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <p className="text-sm font-semibold mb-3">Request Payout</p>
                  <form className="flex flex-col sm:flex-row gap-3" onSubmit={async (e) => {
                    e.preventDefault()
                    const form = e.target as HTMLFormElement
                    const amountEl = form.elements.namedItem('payoutAmount') as HTMLInputElement
                    const notesEl = form.elements.namedItem('payoutNotes') as HTMLInputElement
                    if (!amountEl.value || Number(amountEl.value) <= 0) return
                    try {
                      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
                      const res = await fetch('/api/v1/surveyor/payout', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                        body: JSON.stringify({ amount: Number(amountEl.value), notes: notesEl.value }),
                      })
                      const json = await res.json()
                      if (json.success) {
                        toast.success('Payout request submitted successfully!')
                        form.reset()
                        load()
                      } else {
                        toast.error(json.message || 'Failed to submit payout request')
                      }
                    } catch {
                      toast.error('Failed to submit payout request')
                    }
                  }}>
                    <input name="payoutAmount" type="number" min="1" max={dashData?.pendingEarnings ?? 0}
                      placeholder="Amount (₹)" className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" required />
                    <input name="payoutNotes" type="text" placeholder="Notes (optional)" className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
                    <Button type="submit" size="sm">Request Payout</Button>
                  </form>
                  <p className="mt-2 text-xs text-muted-foreground">Available balance: ₹{(dashData?.pendingEarnings ?? 0).toLocaleString('en-IN')}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Upload Document Dialog */}
      <Dialog open={!!uploadTask} onOpenChange={(open) => !open && setUploadTask(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Verification Report</DialogTitle>
          </DialogHeader>
          <div className="text-xs text-muted-foreground bg-blue-50 text-blue-700 p-3 rounded-lg border border-blue-200">
            <strong>Note:</strong> Uploading the verification document will automatically attach it to the property for Admin verification. After uploading, remember to mark the task as Complete.
          </div>
          <form className="space-y-4" onSubmit={handleUpload}>
            <div className="flex flex-col gap-2">
              <Label>Document Type *</Label>
              <Select value={uploadType} onValueChange={setUploadType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="property_photo">Property Photo</SelectItem>
                  <SelectItem value="verification_document">Verification Document</SelectItem>
                  <SelectItem value="ownership_proof">Ownership Proof</SelectItem>
                  <SelectItem value="verification_remark">Verification Remarks</SelectItem>
                  <SelectItem value="survey_report">Survey Report</SelectItem>
                  <SelectItem value="supporting_file">Supporting File</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Document Title</Label>
              <Input
                placeholder="e.g. Final Site Survey Report"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>File *</Label>
              <Input
                type="file"
                required
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              />
            </div>
            <Button type="submit" className="w-full gap-2" disabled={uploading || !uploadFile}>
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Submit Report"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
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
