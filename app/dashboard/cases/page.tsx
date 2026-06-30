"use client"

import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { TransferModal } from "@/components/cases/TransferModal"
import { toast } from "sonner"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"
import {
  FolderOpen, Plus, ArrowRightLeft, ArrowLeft,
  AlertTriangle, CheckCircle, X, Clock, User,
  ChevronRight, Shield, Eye, XCircle, Loader2
} from "lucide-react"

// ═══════════════════════════════════════════════════════════════════════════════
// Types & Constants
// ═══════════════════════════════════════════════════════════════════════════════

interface CaseItem {
  id: string
  title: string
  description?: string
  caseType: string
  priority: string
  status: string
  currentRole: string
  isPublished: boolean
  isEscalated: boolean
  workflowStage: number
  createdAt: string
  updatedAt: string
  creator?: { id: string; firstName?: string; lastName?: string; email: string; role: string }
  assignee?: { id: string; firstName?: string; lastName?: string; email: string; role: string }
  currentAssignee?: string
  _count?: { transfers: number; activityLogs: number }
}

interface TimelineEntry {
  id: string
  transferType: string
  fromRole?: string
  toRole?: string
  remarks?: string
  createdAt: string
  fromUser?: { firstName?: string; lastName?: string; email: string }
  toUser?: { firstName?: string; lastName?: string; email: string }
}

const STATUS_COLORS: Record<string, string> = {
  CREATED: "bg-blue-500/10 text-blue-600 border-blue-200",
  ASSIGNED: "bg-indigo-500/10 text-indigo-600 border-indigo-200",
  UNDER_VERIFICATION: "bg-amber-500/10 text-amber-600 border-amber-200",
  SURVEY_PENDING: "bg-orange-500/10 text-orange-600 border-orange-200",
  SURVEY_COMPLETED: "bg-teal-500/10 text-teal-600 border-teal-200",
  QC_PENDING: "bg-purple-500/10 text-purple-600 border-purple-200",
  QC_APPROVED: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
  AM_REVIEW: "bg-cyan-500/10 text-cyan-600 border-cyan-200",
  STATE_APPROVAL: "bg-sky-500/10 text-sky-600 border-sky-200",
  ADMIN_REVIEW: "bg-rose-500/10 text-rose-600 border-rose-200",
  PUBLISHED: "bg-green-500/10 text-green-600 border-green-200",
  CLOSED: "bg-gray-500/10 text-gray-600 border-gray-200",
  RETURNED: "bg-red-500/10 text-red-600 border-red-200",
  REJECTED: "bg-red-700/10 text-red-700 border-red-300",
}

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
}

const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: "Customer",
  LEAD_EXECUTIVE: "Lead Executive",
  TEAM_LEADER: "Team Leader",
  VERIFICATION_EXECUTIVE: "Verification Exec",
  SURVEYOR: "Surveyor",
  QUALITY_CHECK: "Quality Check",
  AREA_MANAGER: "Area Manager",
  STATE_HEAD: "State Head",
  ADMIN: "Admin",
}

const CASE_TYPE_LABELS: Record<string, string> = {
  PROPERTY_VERIFICATION: "Property Verification",
  GOVERNMENT_SERVICES: "Government Services",
  LEGAL_DISPUTE: "Legal Dispute",
}

const TRANSFER_RULES: Record<string, string[]> = {
  LEAD_EXECUTIVE: ['TEAM_LEADER'],
  TEAM_LEADER: ['VERIFICATION_EXECUTIVE', 'LEAD_EXECUTIVE'],
  VERIFICATION_EXECUTIVE: ['SURVEYOR', 'TEAM_LEADER'],
  SURVEYOR: ['QUALITY_CHECK', 'VERIFICATION_EXECUTIVE'],
  QUALITY_CHECK: ['AREA_MANAGER', 'SURVEYOR'],
  AREA_MANAGER: ['STATE_HEAD', 'QUALITY_CHECK'],
  STATE_HEAD: ['ADMIN', 'AREA_MANAGER'],
  ADMIN: ['CUSTOMER', 'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE', 'SURVEYOR', 'QUALITY_CHECK', 'AREA_MANAGER', 'STATE_HEAD', 'ADMIN']
}

function formatName(u?: { firstName?: string; lastName?: string; email: string }) {
  if (!u) return "—"
  return (u.firstName || u.lastName) ? `${u.firstName || ""} ${u.lastName || ""}`.trim() : u.email
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main Page Component
// ═══════════════════════════════════════════════════════════════════════════════

export default function CasesDashboardPage() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const [cases, setCases] = useState<CaseItem[]>([])
  const [users, setUsers] = useState<{ id: string; name: string; role: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState("")
  const [typeFilter, setTypeFilter] = useState("")

  // Modal states
  const [createOpen, setCreateOpen] = useState(false)
  const [detailCase, setDetailCase] = useState<CaseItem | null>(null)
  const [timeline, setTimeline] = useState<TimelineEntry[]>([])
  const [timelineLoading, setTimelineLoading] = useState(false)

  const isAdmin = user?.role === "admin" || (user?.role as string) === "ADMIN"

  const fetchCases = useCallback(async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const params = new URLSearchParams()
      params.set("page", page.toString())
      params.set("limit", "15")
      if (statusFilter) params.set("status", statusFilter)
      if (typeFilter) params.set("caseType", typeFilter)

      const tab = searchParams.get("tab")
      if (tab === "my-cases") params.set("assignedToMe", "true")

      const res = await fetch(`/api/v1/cases?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const json = await res.json()
      if (json.success) {
        setCases(json.cases || [])
        setTotalPages(json.pagination?.totalPages || 1)
      }
    } catch (e) {
      console.error(e)
      toast.error("Failed to load cases")
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, typeFilter, searchParams])

  const fetchUsers = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/cases/users", {
        headers: { Authorization: `Bearer ${token}` }
      })
      const json = await res.json()
      if (json.success) setUsers(json.data || [])
    } catch (e) {
      console.error(e)
    }
  }, [])

  useEffect(() => { fetchCases(); fetchUsers() }, [fetchCases, fetchUsers])

  const fetchTimeline = async (caseId: string) => {
    setTimelineLoading(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`/api/v1/cases/${caseId}/timeline`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const json = await res.json()
      if (json.success) setTimeline(json.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setTimelineLoading(false)
    }
  }

  const handleViewDetail = async (c: CaseItem) => {
    setDetailCase(c)
    fetchTimeline(c.id)
  }

  const handleAction = async (action: string, caseId: string, body?: any) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`/api/v1/cases/${caseId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body || {})
      })
      const json = await res.json()
      if (json.success || json.data) {
        toast.success(`Case ${action}d successfully`)
        setDetailCase(null)
        fetchCases()
      } else {
        toast.error(json.error || `Failed to ${action}`)
      }
    } catch (e: any) {
      toast.error(e.message || `Failed to ${action}`)
    }
  }

  return (
    <DashboardShell title="Case Management">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Case Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isAdmin ? "Manage all cases across the organization" : `Manage your assigned cases`}
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New Case
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
        >
          <option value="">All Statuses</option>
          {Object.keys(STATUS_COLORS).map(s => (
            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
          ))}
        </select>
        <select
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          value={typeFilter}
          onChange={e => { setTypeFilter(e.target.value); setPage(1) }}
        >
          <option value="">All Types</option>
          {Object.entries(CASE_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground ml-auto">
          {cases.length} cases • Page {page} of {totalPages}
        </span>
      </div>

      {/* Cases Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : cases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderOpen className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold text-foreground">No Cases Found</h3>
            <p className="text-sm text-muted-foreground mt-1">Create a new case to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {cases.map(c => (
            <Card key={c.id} className="group hover:border-primary/30 transition-all duration-200 cursor-pointer" onClick={() => handleViewDetail(c)}>
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <h3 className="font-semibold text-foreground truncate">{c.title}</h3>
                      {c.isEscalated && (
                        <Badge variant="destructive" className="gap-1 text-[10px]">
                          <AlertTriangle className="h-3 w-3" /> Escalated
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1 mb-3">{c.description || "No description"}</p>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className={`text-[10px] font-medium ${STATUS_COLORS[c.status] || ""}`}>
                        {c.status.replace(/_/g, " ")}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {CASE_TYPE_LABELS[c.caseType] || c.caseType}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] ${PRIORITY_COLORS[c.priority] || ""}`}>
                        {c.priority}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        Stage {c.workflowStage} • {ROLE_LABELS[c.currentRole] || c.currentRole}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0 text-right">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      <span>{formatName(c.assignee)}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{formatDate(c.updatedAt)}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}

      {/* Create Case Dialog */}
      <CreateCaseDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={() => { setCreateOpen(false); fetchCases() }} />

      {/* Case Detail Dialog */}
      {detailCase && (
        <CaseDetailDialog
          caseItem={detailCase}
          timeline={timeline}
          timelineLoading={timelineLoading}
          userRole={user?.role || ""}
          userId={user?.id || ""}
          isAdmin={isAdmin}
          users={users}
          onClose={() => setDetailCase(null)}
          onAction={handleAction}
        />
      )}
    </DashboardShell>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// Create Case Dialog
// ═══════════════════════════════════════════════════════════════════════════════

function CreateCaseDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [caseType, setCaseType] = useState("PROPERTY_VERIFICATION")
  const [priority, setPriority] = useState("LOW")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!title.trim()) return toast.error("Title is required")
    setSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/cases/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, description, caseType, priority })
      })
      const json = await res.json()
      if (json.success) {
        toast.success("Case created successfully")
        setTitle(""); setDescription(""); setCaseType("PROPERTY_VERIFICATION"); setPriority("LOW")
        onCreated()
      } else {
        toast.error(json.error || "Failed to create case")
      }
    } catch (e) {
      toast.error("Failed to create case")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Case</DialogTitle>
          <DialogDescription>Fill in the details to create a new case in the system.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="case-title">Case Title</Label>
            <Input id="case-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Property Verification — Plot #123" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="case-desc">Description</Label>
            <Textarea id="case-desc" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the case details..." rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="case-type">Case Type</Label>
            <select id="case-type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={caseType} onChange={e => setCaseType(e.target.value)}>
              {Object.entries(CASE_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="case-priority">Priority</Label>
            <select id="case-priority" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={priority} onChange={e => setPriority(e.target.value)}>
              {Object.keys(PRIORITY_COLORS).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting || !title.trim()}>
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Creating...</> : "Create Case"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// Case Detail / Timeline Dialog
// ═══════════════════════════════════════════════════════════════════════════════

function CaseDetailDialog({
  caseItem, timeline, timelineLoading, userRole, userId, isAdmin, users, onClose, onAction
}: {
  caseItem: CaseItem
  timeline: TimelineEntry[]
  timelineLoading: boolean
  userRole: string
  userId: string
  isAdmin: boolean
  users: { id: string; name: string; role: string }[]
  onClose: () => void
  onAction: (action: string, caseId: string, body?: any) => void
}) {
  const [remarks, setRemarks] = useState("")
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  
  const isAssignee = caseItem.assignee?.id === userId || caseItem.currentAssignee === userId
  const canAct = isAdmin || isAssignee

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            {caseItem.title}
            {caseItem.isEscalated && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertTriangle className="h-3 w-3" /> Escalated
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>{caseItem.description || "No description provided"}</DialogDescription>
        </DialogHeader>

        {/* Case Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-3">
          <MetaItem label="Status" value={<Badge variant="outline" className={`${STATUS_COLORS[caseItem.status] || ""}`}>{caseItem.status.replace(/_/g, " ")}</Badge>} />
          <MetaItem label="Type" value={CASE_TYPE_LABELS[caseItem.caseType] || caseItem.caseType} />
          <MetaItem label="Priority" value={<Badge className={`${PRIORITY_COLORS[caseItem.priority] || ""}`}>{caseItem.priority}</Badge>} />
          <MetaItem label="Current Role" value={ROLE_LABELS[caseItem.currentRole] || caseItem.currentRole} />
          <MetaItem label="Assignee" value={formatName(caseItem.assignee)} />
          <MetaItem label="Stage" value={`${caseItem.workflowStage}`} />
          <MetaItem label="Created By" value={formatName(caseItem.creator)} />
          <MetaItem label="Created" value={formatDate(caseItem.createdAt)} />
          <MetaItem label="Updated" value={formatDate(caseItem.updatedAt)} />
        </div>

        {/* Remarks Input */}
        {canAct && !["CLOSED", "PUBLISHED"].includes(caseItem.status) && (
          <div className="space-y-2 py-2">
            <Label>Remarks</Label>
            <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add remarks for this action..." rows={2} />
          </div>
        )}

        {/* Action Buttons */}
        {canAct && !["CLOSED", "PUBLISHED"].includes(caseItem.status) && (
          <div className="flex flex-wrap gap-2 py-2">
            {(isAssignee || isAdmin) && (
              <>
                <Button size="sm" variant="outline" className="gap-1.5 border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => setTransferModalOpen(true)}>
                  <ArrowRightLeft className="h-3.5 w-3.5" /> Transfer Case
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50" onClick={() => setReturnModalOpen(true)}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Return Case
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => onAction("escalate", caseItem.id, { remarks })}>
                  <AlertTriangle className="h-3.5 w-3.5" /> Escalate
                </Button>
              </>
            )}
            {isAdmin && (
              <>
                <Button size="sm" variant="outline" className="gap-1.5 border-green-200 text-green-600 hover:bg-green-50" onClick={() => onAction("approve", caseItem.id, { remarks })}>
                  <CheckCircle className="h-3.5 w-3.5" /> Approve
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 border-emerald-200 text-emerald-600 hover:bg-emerald-50" onClick={() => onAction("publish", caseItem.id, { remarks })}>
                  <Eye className="h-3.5 w-3.5" /> Publish
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 border-gray-200 text-gray-600 hover:bg-gray-50" onClick={() => onAction("close", caseItem.id, { remarks })}>
                  <XCircle className="h-3.5 w-3.5" /> Close
                </Button>
              </>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4" /> Transfer Timeline
          </h4>
          {timelineLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <ThemeSpinner /> Loading...
            </div>
          ) : timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No transfers yet</p>
          ) : (
            <div className="space-y-3">
              {timeline.map((t, i) => (
                <div key={t.id} className="relative pl-6">
                  {i < timeline.length - 1 && (
                    <div className="absolute left-[9px] top-5 h-full w-px bg-border" />
                  )}
                  <div className="absolute left-0 top-1 rounded-full bg-background border-2 border-primary p-0.5">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{t.transferType}</Badge>
                      <span className="text-[10px] text-muted-foreground">{formatDate(t.createdAt)}</span>
                    </div>
                    <p className="text-xs">
                      <span className="font-medium">{ROLE_LABELS[t.fromRole || ""] || t.fromRole}</span>
                      {" → "}
                      <span className="font-medium">{ROLE_LABELS[t.toRole || ""] || t.toRole || "—"}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatName(t.fromUser)} → {formatName(t.toUser)}
                    </p>
                    {t.remarks && (
                      <p className="text-xs italic text-muted-foreground bg-muted/50 rounded p-1.5 mt-1">"{t.remarks}"</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transfer Modal */}
        <TransferModal
          isOpen={transferModalOpen}
          onClose={() => setTransferModalOpen(false)}
          caseId={caseItem.id}
          allowedRoles={isAdmin ? TRANSFER_RULES.ADMIN : (TRANSFER_RULES[caseItem.currentRole] || [])}
          availableUsers={users}
          onTransfer={async (toUserId, transferRemarks) => {
            onAction("transfer", caseItem.id, { toUserId, remarks: transferRemarks })
          }}
        />

        {/* Return Modal */}
        <TransferModal
          isOpen={returnModalOpen}
          onClose={() => setReturnModalOpen(false)}
          caseId={caseItem.id}
          allowedRoles={isAdmin ? TRANSFER_RULES.ADMIN : (TRANSFER_RULES[caseItem.currentRole] || [])}
          availableUsers={users}
          onTransfer={async (toUserId, returnRemarks) => {
            onAction("return", caseItem.id, { toUserId, remarks: returnRemarks })
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// Meta Item Helper
// ═══════════════════════════════════════════════════════════════════════════════

function MetaItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
      <div className="text-sm font-medium text-foreground mt-0.5">{value}</div>
    </div>
  )
}
