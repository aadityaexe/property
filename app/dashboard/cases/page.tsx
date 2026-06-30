"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  FolderOpen, Plus, AlertTriangle, User,
  ChevronRight, Loader2
} from "lucide-react"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"

import { CreateCaseDialog } from "@/components/cases/CreateCaseDialog"
import { CaseDetailDialog } from "@/components/cases/CaseDetailDialog"
import { STATUS_COLORS, CASE_TYPE_LABELS, PRIORITY_COLORS, ROLE_LABELS } from "@/lib/constants/cases"
import { formatName, formatDate } from "@/lib/cases-helpers"
import type { CaseItem, TimelineEntry } from "@/types/cases"

function CasesDashboardContent() {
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

export default function CasesDashboardPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <CasesDashboardContent />
    </Suspense>
  )
}
