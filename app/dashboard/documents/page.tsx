"use client"

import { useEffect, useState } from "react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { FileText, Search, Eye, Trash2, Lock, Share2, Users, MapPin, CheckCircle, AlertTriangle } from "lucide-react"
import Image from "next/image"
import { formatINR } from "@/lib/utils"
import { toast } from "sonner"

// ── Cookie-only auth fetch (no localStorage JWT) ───────────────────────────
async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  })
  return res.json()
}

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-700 border-green-300",
  pending: "bg-yellow-100 text-yellow-700 border-yellow-300",
  verified: "bg-blue-100 text-blue-700 border-blue-300",
  rejected: "bg-red-100 text-red-700 border-red-300",
  expired: "bg-gray-100 text-gray-700 border-gray-300",
}

export default function DocumentsDashboard() {
  const [documents, setDocuments] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  // Role is determined server-side — fetched from /api/v1/auth/me
  const [isAdmin, setIsAdmin] = useState(false)

  async function load() {
    setLoading(true)
    const res = await apiFetch("/api/v1/documents?pageSize=50")
    if (res.success) {
      setDocuments(res.data)
      setTotal(res.total ?? res.data.length)
    }
    setLoading(false)
  }

  useEffect(() => {
    // Determine admin role from server-side profile — no client-side JWT decode
    apiFetch("/api/v1/auth/me").then((res) => {
      if (res.success && res.data?.role) {
        const role = String(res.data.role).toLowerCase()
        setIsAdmin(role === "admin" || role === "team")
      }
    }).catch(() => {})
    load()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleApproveProperty(propertyId: string) {
    if (!confirm("Are you sure you want to approve this property and list it on the website?")) return
    const res = await apiFetch(`/api/v1/properties/${propertyId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "approved", isVerified: true }),
    })
    if (res.success || res.ok) {
      toast.success("Property approved successfully!")
      setDocuments(prev => prev.map(d => d.property?.id === propertyId ? { ...d, property: { ...d.property, status: "approved" } } : d))
    } else {
      toast.error(res.message || "Failed to approve property.")
    }
  }

  async function handleVerifyDocument(documentId: string) {
    if (!confirm("Are you sure you want to verify this document?")) return
    const res = await apiFetch(`/api/v1/documents/${documentId}`, {
      method: "PUT",
      body: JSON.stringify({ status: "verified" }),
    })
    if (res.success || res.ok) {
      toast.success("Document verified successfully!")
      setDocuments(prev => prev.map(d => d.id === documentId ? { ...d, status: "verified" } : d))
    } else {
      toast.error(res.message || "Failed to verify document.")
    }
  }

  const [statusFilter, setStatusFilter] = useState("all")

  const filtered = documents.filter((d) => {
    const matchesSearch = d.title?.toLowerCase().includes(search.toLowerCase()) || d.type?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || d.status === statusFilter
    return matchesSearch && matchesStatus
  })

  async function handleDelete(id: string) {
    if (!confirm("Delete this document?")) return
    const res = await apiFetch(`/api/v1/documents/${id}`, { method: "DELETE" })
    if (!res.success) {
      toast.error(res.message || "Could not delete document.")
      return
    }
    toast.success("Document deleted.")
    load()
  }

  const stats = [
    { label: "Total Documents", value: total, icon: FileText, color: "text-blue-600" },
    { label: "Verified", value: documents.filter((d) => d.status === "verified").length, icon: Share2, color: "text-green-600" },
    { label: "Pending Review", value: documents.filter((d) => d.status === "pending").length, icon: Lock, color: "text-yellow-600" },
    { label: "Rejected", value: documents.filter((d) => d.status === "rejected").length, icon: Users, color: "text-red-600" },
  ]

  return (
    <DashboardShell title="Documents" description="Manage your uploaded documents">
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="rounded-lg bg-muted p-3"><Icon className={`h-5 w-5 ${s.color}`} /></div>
                <div>
                  {loading ? <Skeleton className="h-6 w-10" /> : <p className="text-2xl font-bold">{s.value}</p>}
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex gap-1 bg-muted p-1 rounded-lg w-full sm:w-auto overflow-x-auto hide-scrollbar">
          {["all", "pending", "verified", "rejected"].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                statusFilter === status ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {status === "all" ? "All Documents" : status === "pending" ? "Pending Review" : status}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search documents..." className="pl-10 bg-white" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No documents found.</CardContent></Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(
            filtered.reduce((acc, doc) => {
              const key = doc.property?.id || "general"
              if (!acc[key]) acc[key] = { property: doc.property, docs: [] }
              acc[key].docs.push(doc)
              return acc
            }, {} as Record<string, { property: any; docs: any[] }>)
          ).map(([key, group]: [string, any]) => (
            <Card key={key} className="overflow-hidden border-0 shadow-sm ring-1 ring-border/50">
              {group.property ? (
                <div className="bg-secondary/30 px-5 py-4 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">{group.property.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {group.property.location}
                      </p>
                      <span className="text-muted-foreground/30">•</span>
                      <p className="text-xs font-medium text-primary">{formatINR(group.property.price)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-fit capitalize">{group.property.status?.replace(/_/g, " ")}</Badge>
                    {isAdmin && group.property.status !== "approved" && (
                      <div className="flex items-center gap-2" title={group.docs.some((d: any) => d.status !== "verified") ? "Verify all documents first" : "Approve Property"}>
                        <Button
                          size="sm"
                          className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                          disabled={group.docs.some((d: any) => d.status !== "verified")}
                          onClick={() => handleApproveProperty(group.property.id)}
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Approve Property
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-secondary/30 px-5 py-4 border-b">
                  <h3 className="font-semibold text-lg text-foreground">General Documents</h3>
                  <p className="text-xs text-muted-foreground mt-1">Documents not associated with a specific property</p>
                </div>
              )}

              <CardContent className="p-0">
                <div className="divide-y">
                  {group.docs.map((doc: any) => (
                    <div key={doc.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 text-primary p-2 mt-0.5">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">{doc.title}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {doc.user && (
                              <div className="flex items-center gap-1.5 shrink-0 bg-secondary/50 px-2 py-0.5 rounded-full">
                                {doc.user.profile?.avatarUrl ? (
                                  <div className="relative h-4 w-4 rounded-full overflow-hidden">
                                    <Image src={doc.user.profile.avatarUrl} alt="Avatar" fill className="object-cover" sizes="16px" />
                                  </div>
                                ) : (
                                  <div className="h-4 w-4 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">
                                    {doc.user.firstName?.[0]?.toUpperCase() || "U"}
                                  </div>
                                )}
                                <span className="text-[10px] font-medium text-muted-foreground capitalize">
                                  {doc.user.firstName ? `${doc.user.firstName} ${doc.user.lastName || ""}` : "Unknown User"} • {doc.user.role}
                                </span>
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground capitalize">
                              {doc.type?.replace(/_/g, " ")} · {new Date(doc.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          {/* Rejection reason preview */}
                          {doc.status === "rejected" && doc.rejectionReason && (
                            <div className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-600 bg-rose-50 rounded-lg px-2.5 py-1.5 border border-rose-100 max-w-sm">
                              <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                              <span>{doc.rejectionReason}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                        <Badge variant="outline" className={statusColors[doc.status] ?? "bg-gray-100 text-gray-700"}>
                          {doc.status}
                        </Badge>
                        {isAdmin && doc.status !== "verified" && (
                          <Button variant="outline" size="sm" className="h-8 text-emerald-600 border-emerald-200 hover:text-emerald-700 hover:bg-emerald-50" onClick={() => handleVerifyDocument(doc.id)}>
                            Verify
                          </Button>
                        )}
                        {doc.url && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary/80 hover:bg-primary/10" asChild>
                            <a href={`/api/v1/documents/${doc.id}/download?redirect=1`} target="_blank" rel="noreferrer"><Eye className="h-4 w-4" /></a>
                          </Button>
                        )}
                        {/* Only allow delete of non-pending docs */}
                        {doc.status !== "pending" && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(doc.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                        {doc.status === "pending" && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground cursor-not-allowed" disabled title="Cannot delete a document under review">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  )
}
