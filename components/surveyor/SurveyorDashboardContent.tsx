"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, CheckCircle, AlertCircle, Star, Calendar, Upload, ArrowRight, UserCircle } from "lucide-react"
import { toast } from "sonner"
import { StaggerChildren } from "@/components/animated"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StatCard } from "@/components/dashboard/user/shared"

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

export function SurveyorDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const [activeTab, setActiveTab] = useState("tasks")
  const [taskFilter, setTaskFilter] = useState("all") // all, pending, completed

  const [dashData, setDashData] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Upload state
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadTitle, setUploadTitle] = useState("")
  const [uploadType, setUploadType] = useState("survey_report")
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (tabParam) {
      const validTabs = ["tasks", "payouts"]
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
    if (!uploadFile || !selectedTask) return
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
          title: uploadTitle || `${uploadType.replace('_', ' ')} - ${selectedTask.property?.title || "Property"}`,
          url: uploadJson.url,
          type: uploadType,
          propertyId: selectedTask.propertyId,
        }),
      })

      if (docRes.success) {
        toast.success("Document uploaded successfully")
        // Don't close panel, just reset upload state so they can upload more or mark complete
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

  const stats = [
    { label: "Active Tasks", value: dashData?.activeTasks ?? 0, icon: AlertCircle, color: "bg-blue-500/10 text-blue-600" },
    { label: "Completed", value: dashData?.completedTasks ?? 0, icon: CheckCircle, color: "bg-green-500/10 text-green-600" },
    { label: "Avg Rating", value: dashData?.avgRating ? `${dashData.avgRating}/5` : "N/A", icon: Star, color: "bg-amber-500/10 text-amber-600" },
  ]

  return (
    <DashboardShell title="Surveyor Dashboard" description="Manage survey tasks and track earnings">
      {/* Stats — overview only */}
      {isOverview && (
        <StaggerChildren className="mb-6 grid gap-4 md:grid-cols-3" variant="fade-up" staggerMs={50}>
          {stats.map((s) => (
            <StatCard 
              key={s.label}
              label={s.label}
              value={s.value}
              icon={s.icon}
              colorClass={s.color}
              loading={loading}
            />
          ))}
        </StaggerChildren>
      )}

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value)
        router.replace(`/dashboard/surveyor?tab=${value}`, { scroll: false })
      }} className="space-y-4">

        <TabsList className="mb-4">
          <TabsTrigger value="tasks">My Tasks</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-4 animate-fade-in">
          <div className="flex flex-wrap gap-2 mb-4">
            {['all', 'assigned', 'in_progress', 'completed'].map(f => (
              <Button key={f} size="sm" variant={taskFilter === f ? 'default' : 'outline'} onClick={() => setTaskFilter(f)} className="h-8 text-xs capitalize">
                {f.replace('_', ' ')}
              </Button>
            ))}
          </div>

          <div className="relative flex h-[calc(100dvh-200px)] min-h-[600px] w-full overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
            
            {/* ─── MAIN TABLE SECTION ─── */}
            <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedTask ? 'md:mr-[400px]' : ''}`}>
              <div className="flex-1 overflow-auto bg-white/50">
                {loading ? (
                  <div className="p-6 space-y-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
                ) : tasks.filter(t => taskFilter === 'all' || t.status === taskFilter).length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="flex flex-col items-center text-center text-muted-foreground p-6">
                      <AlertCircle className="h-8 w-8 mb-2 opacity-50" />
                      <p>No tasks found for this filter.</p>
                    </div>
                  </div>
                ) : (
                  <Table>
                    <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 md:px-6">Property & Type</TableHead>
                        <TableHead className="hidden sm:table-cell text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Schedule</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                        <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-3 md:px-6"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tasks.filter(t => taskFilter === 'all' || t.status === taskFilter).map((task) => (
                        <TableRow 
                          key={task.id} 
                          className={`cursor-pointer transition-colors border-b border-gray-50 hover:bg-gray-50/80 ${selectedTask?.id === task.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                          onClick={() => setSelectedTask(task)}
                        >
                          <TableCell className="px-3 md:px-6 py-3 md:py-4 whitespace-normal min-w-[200px]">
                            <div className="font-bold text-sm text-gray-900">{task.property?.title ?? "Property Survey"}</div>
                            <div className="text-xs text-muted-foreground mt-0.5 flex items-start gap-1">
                              <MapPin className="h-3 w-3 mt-0.5 shrink-0" /> <span className="line-clamp-2">{task.property?.location ?? "—"}</span>
                            </div>
                            {task.taskType && <div className="text-[10px] text-gray-500 uppercase font-bold mt-1">Type: {task.taskType}</div>}
                            {/* Show schedule here on mobile only */}
                            <div className="sm:hidden mt-2">
                              {task.scheduledAt ? (
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <Calendar className="h-3 w-3 shrink-0" />
                                  {new Date(task.scheduledAt).toLocaleDateString()}
                                </div>
                              ) : (
                                <span className="text-[10px] text-gray-400">Not scheduled</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell py-3 md:py-4">
                            {task.scheduledAt ? (
                              <div className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                {new Date(task.scheduledAt).toLocaleDateString()}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">Not scheduled</span>
                            )}
                          </TableCell>
                          <TableCell className="py-3 md:py-4">
                            <Badge variant="outline" className={`${statusColors[task.status] ?? ""} capitalize`}>{task.status?.replace(/_/g, " ")}</Badge>
                          </TableCell>
                          <TableCell className="text-right py-3 md:py-4 px-3 md:px-6">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </div>

            {/* ─── SLIDE-OVER DETAIL PANEL ─── */}
            <div 
              className={`absolute inset-y-0 right-0 w-full sm:w-[400px] bg-white border-l border-gray-100 shadow-2xl transform transition-transform duration-300 ease-in-out z-20 flex flex-col ${selectedTask ? 'translate-x-0' : 'translate-x-full'}`}
            >
              {selectedTask && (
                <>
                  {/* Panel Header */}
                  <div className="flex-none flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedTask(null)}>
                        X
                      </Button>
                      <h3 className="font-bold text-gray-900 text-sm">Task Details</h3>
                    </div>
                    <Badge variant="outline" className={`${statusColors[selectedTask.status] ?? ""} capitalize`}>{selectedTask.status?.replace(/_/g, " ")}</Badge>
                  </div>

                  {/* Panel Body */}
                  <div className="flex-1 overflow-y-auto p-0">
                    <div className="p-6 space-y-6">
                      
                      {/* Actions Banner */}
                      <div className="flex flex-wrap items-center gap-2">
                        {selectedTask.propertyId && (
                          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => router.push(`/properties/${selectedTask.propertyId}`)}>
                            View Property <ArrowRight className="h-3 w-3" />
                          </Button>
                        )}
                        {selectedTask.status === "assigned" && (
                          <Button size="sm" className="h-8 text-xs w-full mt-2" onClick={() => { updateTask(selectedTask.id, "in_progress"); setSelectedTask({...selectedTask, status: "in_progress"}) }}>
                            Start Task
                          </Button>
                        )}
                        {selectedTask.status === "in_progress" && (
                          <Button size="sm" className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 w-full mt-2" onClick={() => { updateTask(selectedTask.id, "completed"); setSelectedTask({...selectedTask, status: "completed"}) }}>
                            Mark Task Complete
                          </Button>
                        )}
                      </div>

                      {/* Info Cards */}
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Property</h4>
                          <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                            <p className="font-bold text-sm text-gray-900">{selectedTask.property?.title ?? "Property Survey"}</p>
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" /> {selectedTask.property?.location ?? "—"}
                            </p>
                          </div>
                        </div>

                        {selectedTask.property?.owner && (
                          <div>
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Owner</h4>
                            <div className="bg-secondary/20 p-3 border border-gray-100 rounded-xl">
                              <p className="font-bold text-sm text-gray-900 flex items-center gap-1.5"><UserCircle className="h-4 w-4 text-gray-400" /> {selectedTask.property.owner.firstName} {selectedTask.property.owner.lastName}</p>
                              <p className="text-xs text-gray-600 mt-1">{selectedTask.property.owner.phone || selectedTask.property.owner.email}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Upload Form - Only visible if in_progress or completed (to allow late uploads) */}
                      {(selectedTask.status === "in_progress" || selectedTask.status === "completed") && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5"><Upload className="h-3.5 w-3.5" /> Upload Report</h4>
                          <div className="bg-white p-4 border border-gray-100 rounded-xl shadow-sm">
                            <div className="text-[10px] text-blue-700 bg-blue-50 p-2 rounded mb-4">
                              Uploading will attach the document to the property for Admin verification.
                            </div>
                            <form className="space-y-3" onSubmit={handleUpload}>
                              <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">Type *</Label>
                                <Select value={uploadType} onValueChange={setUploadType}>
                                  <SelectTrigger className="h-8 text-xs bg-gray-50/50">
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
                              <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">Title</Label>
                                <Input
                                  placeholder="e.g. Final Site Survey Report"
                                  value={uploadTitle}
                                  onChange={(e) => setUploadTitle(e.target.value)}
                                  className="h-8 text-xs bg-gray-50/50"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">File *</Label>
                                <Input
                                  type="file"
                                  required
                                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                  className="h-8 text-xs bg-gray-50/50"
                                />
                              </div>
                              <Button type="submit" size="sm" className="w-full gap-2 mt-2 h-8 text-xs" disabled={uploading || !uploadFile}>
                                <Upload className="h-3.5 w-3.5" />
                                {uploading ? "Uploading..." : "Submit Report"}
                              </Button>
                            </form>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </TabsContent>

        {/* ─── PAYOUTS TAB ─── */}
        <TabsContent value="payouts" className="space-y-4 animate-fade-in">
          <SurveyorPayouts />
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}

function SurveyorPayouts() {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [amount, setAmount] = useState("");
  const [bankDetails, setBankDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadPayouts = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/v1/surveyor/payout");
      if (res.success) {
        setPayouts(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayouts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (!bankDetails.trim()) {
      toast.error("Please enter bank details");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/v1/surveyor/payout", {
        method: "POST",
        body: JSON.stringify({ amount, bankDetails, notes }),
      });
      if (res.success) {
        toast.success(res.message);
        setAmount("");
        setBankDetails("");
        setNotes("");
        loadPayouts();
      } else {
        toast.error(res.message || "Failed to submit payout");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-1">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-4">
          <h3 className="text-lg font-semibold mb-4">Request Payout</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Amount (₹)</Label>
              <Input type="number" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} required min="1" />
            </div>
            <div className="space-y-2">
              <Label>Bank Details</Label>
              <Input type="text" placeholder="Account No, IFSC, Bank Name" value={bankDetails} onChange={(e) => setBankDetails(e.target.value)} required />
              <p className="text-xs text-muted-foreground">Your details are encrypted and securely stored.</p>
            </div>
            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Input type="text" placeholder="e.g. June Surveys" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <Button type="submit" className="w-full mt-2" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Request"}
            </Button>
          </form>
        </div>
      </div>

      <div className="md:col-span-2">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold">Payout History</h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading payouts...</div>
          ) : payouts.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No payout history found.</div>
          ) : (
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead>Amount</TableHead>
                  <TableHead>Requested Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium text-gray-900">₹{p.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`capitalize ${p.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : p.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                        {p.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
