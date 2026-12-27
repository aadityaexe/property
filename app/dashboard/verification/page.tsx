"use client"

import { useEffect, useState, useCallback } from "react"
import {
  ShieldCheck, Upload, FileCheck, CheckCircle, Clock, X, Search,
  FileText, Award, ExternalLink, Plus, AlertTriangle, HelpCircle,
  ChevronRight, RefreshCw, Eye, Landmark, FileBadge, FileWarning,
  RotateCcw, Building, Calendar, User, Shield
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

// ── Document type config ────────────────────────────────────────────────────
const DOCUMENT_TYPES = [
  { value: "aadhaar", label: "Aadhaar Card (Identity KYC)", category: "KYC", icon: User },
  { value: "pan", label: "PAN Card (Financial Identification)", category: "KYC", icon: FileBadge },
  { value: "registry_deed", label: "Registered Sale Deed / Title Deed", category: "Property Title", icon: FileCheck },
  { value: "khatian", label: "Khatian Record (1932 / 1964 / CS / RS)", category: "Land Record", icon: Landmark },
  { value: "mutation_cert", label: "Mutation Certificate (Dakhil Kharij)", category: "Government", icon: Building },
  { value: "lpc", label: "Land Possession Certificate (LPC)", category: "Government", icon: Shield },
  { value: "tax_receipt", label: "Holding Tax / Lagan Receipt", category: "Tax & Dues", icon: FileText },
  { value: "encumbrance_cert", label: "Non-Encumbrance Certificate (NEC)", category: "Legal Safety", icon: ShieldCheck },
]

const DOCUMENT_TYPE_MAP = Object.fromEntries(DOCUMENT_TYPES.map(d => [d.value, d]))

const ALLOWED_HOSTS_LABEL = "Cloudinary, Google Drive, OneDrive, or Dropbox"

// ── Cookie-only auth fetch (no localStorage JWT) ───────────────────────────
async function apiFetch(url: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  })
  return res.json()
}

// ── Status helpers ──────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "verified":
      return (
        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 gap-1.5 px-2.5 py-1">
          <CheckCircle className="w-3.5 h-3.5" /> Verified
        </Badge>
      )
    case "pending":
      return (
        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 gap-1.5 px-2.5 py-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
          </span>
          Under Review
        </Badge>
      )
    case "rejected":
      return (
        <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 gap-1.5 px-2.5 py-1">
          <X className="w-3.5 h-3.5" /> Rejected
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

// ── Document Timeline ───────────────────────────────────────────────────────
function DocumentTimeline({ doc }: { doc: any }) {
  const steps = [
    {
      label: "Submitted",
      date: doc.createdAt,
      done: true,
      icon: Upload,
      color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400",
    },
    {
      label: "Under Review",
      date: doc.status !== "pending" ? doc.updatedAt : null,
      done: doc.status !== "pending" || true, // always done for "in progress"
      inProgress: doc.status === "pending",
      icon: Clock,
      color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400",
    },
    {
      label: doc.status === "rejected" ? "Rejected" : "Verified",
      date: doc.status === "verified" ? doc.verifiedAt : doc.status === "rejected" ? doc.updatedAt : null,
      done: doc.status === "verified" || doc.status === "rejected",
      icon: doc.status === "verified" ? CheckCircle : doc.status === "rejected" ? FileWarning : Shield,
      color: doc.status === "verified"
        ? "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400"
        : doc.status === "rejected"
        ? "text-rose-600 bg-rose-100 dark:bg-rose-900/30 dark:text-rose-400"
        : "text-muted-foreground bg-muted",
    },
  ]

  return (
    <div className="space-y-3">
      {steps.map((step, idx) => {
        const Icon = step.icon
        return (
          <div key={idx} className="flex gap-3 items-start">
            <div className={`mt-0.5 shrink-0 flex items-center justify-center w-7 h-7 rounded-full ${step.color} ${step.inProgress ? "ring-2 ring-amber-400/40 ring-offset-1" : ""}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{step.label}</p>
              {step.date ? (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {new Date(step.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
              ) : step.inProgress ? (
                <p className="text-xs text-amber-600 font-medium mt-0.5">In progress…</p>
              ) : (
                <p className="text-xs text-muted-foreground mt-0.5">Pending</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Document Detail Panel ───────────────────────────────────────────────────
function DocumentDetailPanel({
  doc,
  onClose,
  onReupload,
}: {
  doc: any
  onClose: () => void
  onReupload: (doc: any) => void
}) {
  const typeConfig = DOCUMENT_TYPE_MAP[doc.type]
  const TypeIcon = typeConfig?.icon || FileText
  const isImage = doc.url && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(doc.url)
  const isPdf = doc.url && /\.pdf(\?|$)/i.test(doc.url)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <TypeIcon className="w-4 h-4 text-primary" />
          </div>
          <h3 className="text-base font-bold text-foreground">Document Details</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Close panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Status + Title */}
        <div className="space-y-2">
          <StatusBadge status={doc.status} />
          <h2 className="text-lg font-bold text-foreground leading-snug break-words">{doc.title}</h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="font-bold uppercase tracking-wide text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              {typeConfig?.label || doc.type.replace(/_/g, " ")}
            </span>
            {typeConfig?.category && (
              <span className="bg-secondary px-2 py-0.5 rounded-full">{typeConfig.category}</span>
            )}
          </div>
        </div>

        {/* Rejection Reason — shown prominently */}
        {doc.status === "rejected" && doc.rejectionReason && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-800 p-4 space-y-2">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <p className="text-sm font-bold">Rejection Reason</p>
            </div>
            <p className="text-sm text-rose-800 dark:text-rose-300 leading-relaxed">{doc.rejectionReason}</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2 w-full gap-2 border-rose-300 text-rose-700 hover:bg-rose-100 dark:border-rose-700 dark:text-rose-400"
              onClick={() => onReupload(doc)}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Re-upload Corrected Version
            </Button>
          </div>
        )}

        {/* Verified info */}
        {doc.status === "verified" && doc.verifiedAt && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-800 p-4 space-y-1">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <CheckCircle className="w-4 h-4" />
              <p className="text-sm font-bold">Verified by Bharat Bhoomi Team</p>
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-500">
              {new Date(doc.verifiedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        )}

        {/* Timeline */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Verification Timeline
          </p>
          <DocumentTimeline doc={doc} />
        </div>

        {/* Linked property */}
        {doc.property && (
          <div className="pt-3 border-t border-border">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5" /> Linked Property
            </p>
            <div className="rounded-lg bg-secondary/50 p-3 border border-border">
              <p className="font-semibold text-sm text-foreground">{doc.property.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{doc.property.location}</p>
            </div>
          </div>
        )}

        {/* File Preview */}
        {doc.url && (
          <div className="pt-3 border-t border-border space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Document Preview
            </p>
            {isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={doc.url}
                alt={doc.title}
                className="w-full rounded-lg border border-border object-cover max-h-48"
              />
            ) : isPdf ? (
              <iframe
                src={doc.url}
                title={doc.title}
                className="w-full h-48 rounded-lg border border-border bg-muted"
              />
            ) : null}
            <Button variant="outline" size="sm" className="w-full gap-2 text-xs" asChild>
              <a href={`/api/v1/documents/${doc.id}/download?redirect=1`} target="_blank" rel="noreferrer">
                <ExternalLink className="w-3.5 h-3.5" /> Open Full Document
              </a>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Trust Score Breakdown ───────────────────────────────────────────────────
function TrustBreakdown({ missingCategories }: { missingCategories: string[] }) {
  if (!missingCategories || missingCategories.length === 0) return null
  return (
    <div className="mt-4 p-4 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 space-y-2">
      <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5" /> Missing Document Categories
      </p>
      <div className="flex flex-wrap gap-2">
        {missingCategories.map(cat => (
          <span key={cat} className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-700 px-2.5 py-1 rounded-full font-medium">
            {cat}
          </span>
        ))}
      </div>
      <p className="text-xs text-amber-600 dark:text-amber-500">
        Upload documents from the above categories to increase your trust score and reach Gold or Platinum level.
      </p>
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function VerificationPage() {
  const [data, setData] = useState<{
    documents: any[]
    stats: { total: number; verified: number; pending: number; rejected: number; progress: number; trustTier: string; missingCategories: string[] }
  } | null>(null)

  const [loading, setLoading] = useState(true)
  const [userProperties, setUserProperties] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null)

  // Upload Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formTitle, setFormTitle] = useState("")
  const [formType, setFormType] = useState("aadhaar")
  const [formUrl, setFormUrl] = useState("")
  const [formPropertyId, setFormPropertyId] = useState<string | null>(null)
  // Pre-fill for re-upload
  const [reuploadFrom, setReuploadFrom] = useState<any | null>(null)

  const fetchVerificationData = useCallback(async () => {
    try {
      const res = await apiFetch("/api/v1/verification")
      if (res.success) setData(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchUserProperties = useCallback(async () => {
    try {
      const res = await apiFetch("/api/v1/user/properties")
      if (res.success && res.data) setUserProperties(res.data)
    } catch {}
  }, [])

  useEffect(() => {
    fetchVerificationData()
    fetchUserProperties()
  }, [fetchVerificationData, fetchUserProperties])

  const openReupload = (doc: any) => {
    setReuploadFrom(doc)
    setFormTitle(doc.title)
    setFormType(doc.type)
    setFormUrl("")
    setFormPropertyId(doc.propertyId || null)
    setSelectedDoc(null)
    setIsModalOpen(true)
  }

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim()) { toast.error("Please enter a document title."); return }
    if (!formUrl.trim()) { toast.error("Please enter a valid document file URL or link."); return }

    setUploading(true)
    try {
      const res = await apiFetch("/api/v1/verification", {
        method: "POST",
        body: JSON.stringify({
          title: formTitle.trim(),
          type: formType,
          url: formUrl.trim(),
          propertyId: formPropertyId === "none" ? null : formPropertyId,
        }),
      })

      if (res.success) {
        toast.success(res.message || "Document submitted for verification!")
        setIsModalOpen(false)
        setFormTitle("")
        setFormUrl("")
        setFormPropertyId(null)
        setReuploadFrom(null)
        fetchVerificationData()
      } else {
        toast.error(res.message || "Failed to submit document.")
      }
    } catch {
      toast.error("Network error while submitting document.")
    } finally {
      setUploading(false)
    }
  }

  const stats = data?.stats ?? { total: 0, verified: 0, pending: 0, rejected: 0, progress: 0, trustTier: "Bronze", missingCategories: [] }
  const documents = data?.documents ?? []

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) || doc.type.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const tierColors: Record<string, string> = {
    Bronze: "from-orange-500 to-amber-600",
    Silver: "from-slate-400 to-slate-600",
    Gold: "from-yellow-400 to-amber-500",
    Platinum: "from-emerald-400 to-teal-600",
  }

  return (
    <DashboardShell title="Identity & Document Verification" description="Submit and track your KYC identity & property legal title verification documents.">

      {/* ── Top Banner ── */}
      <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/10 via-background to-primary/5 shadow-sm overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Verification Trust Score</h2>
                  <p className="text-xs text-muted-foreground">Complete document verification to unlock Verified Seller badge and priority listings.</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">Verification Progress</span>
                  <span className="text-primary font-mono">{stats.progress}% Completed</span>
                </div>
                <Progress value={stats.progress} className="h-2.5 bg-secondary" />
              </div>

              <TrustBreakdown missingCategories={stats.missingCategories} />
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6 shrink-0">
              <div className="text-center md:text-right">
                <p className="text-xs text-muted-foreground font-medium">Current Trust Rank</p>
                <Badge className={`mt-1 bg-gradient-to-r ${tierColors[stats.trustTier] || tierColors.Bronze} text-white font-bold text-xs uppercase px-3 py-1`}>
                  <Award className="w-3.5 h-3.5 mr-1" />
                  {stats.trustTier} Level
                </Badge>
              </div>

              {/* Upload Dialog */}
              <Dialog open={isModalOpen} onOpenChange={(open) => { setIsModalOpen(open); if (!open) setReuploadFrom(null) }}>
                <DialogTrigger asChild>
                  <Button className="gap-2 shadow-md hover:scale-[1.02] transition-transform">
                    <Plus className="w-4 h-4" /> Upload Document
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[520px]">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-foreground">
                      <Upload className="w-5 h-5 text-primary" />
                      {reuploadFrom ? "Re-upload Corrected Document" : "Submit Document for Verification"}
                    </DialogTitle>
                    <DialogDescription>
                      {reuploadFrom
                        ? `Re-submitting a corrected version of: "${reuploadFrom.title}"`
                        : "Upload identity KYC or property land title records for official verification."}
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleUploadSubmit} className="space-y-4 py-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-title">Document Title</Label>
                      <Input
                        id="doc-title"
                        placeholder="e.g. Aadhaar Card / Morabadi Land Sale Deed"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="doc-type">Document Category</Label>
                      <Select value={formType} onValueChange={setFormType}>
                        <SelectTrigger id="doc-type">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {DOCUMENT_TYPES.map((dt) => (
                            <SelectItem key={dt.value} value={dt.value}>
                              <span className="flex items-center gap-2">
                                <dt.icon className="w-3.5 h-3.5 text-muted-foreground" />
                                {dt.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {userProperties.length > 0 && (
                      <div className="space-y-1.5">
                        <Label htmlFor="doc-prop">Link to Property (Optional)</Label>
                        <Select value={formPropertyId || "none"} onValueChange={setFormPropertyId}>
                          <SelectTrigger id="doc-prop">
                            <SelectValue placeholder="Select Property (Optional)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">General / Personal Identity KYC</SelectItem>
                            {userProperties.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.title} ({p.location})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="doc-url">Document File URL / Cloud Link</Label>
                      <Input
                        id="doc-url"
                        placeholder="https://res.cloudinary.com/... or Google Drive / OneDrive link"
                        value={formUrl}
                        onChange={(e) => setFormUrl(e.target.value)}
                      />
                      <div className="rounded-lg bg-muted p-2.5 space-y-1">
                        <p className="text-[11px] font-semibold text-muted-foreground">Accepted sources: {ALLOWED_HOSTS_LABEL}</p>
                        <p className="text-[11px] text-muted-foreground">Supported formats: PDF, JPG, PNG, WEBP (Max 15MB) · HTTPS only</p>
                      </div>
                    </div>

                    <DialogFooter className="pt-2">
                      <Button type="button" variant="outline" onClick={() => { setIsModalOpen(false); setReuploadFrom(null) }}>Cancel</Button>
                      <Button type="submit" disabled={uploading}>
                        {uploading ? "Submitting..." : "Submit for Verification"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-4 border-t border-border/50">
            {[
              { label: "Total Documents", value: stats.total, icon: FileCheck, color: "text-foreground", bg: "bg-background/50 border-border" },
              { label: "Verified", value: stats.verified, icon: CheckCircle, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/5 border-emerald-500/20" },
              { label: "Under Review", value: stats.pending, icon: Clock, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/5 border-amber-500/20" },
              { label: "Rejected", value: stats.rejected, icon: X, color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-500/5 border-rose-500/20" },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className={`flex items-center gap-3 p-3 rounded-lg border ${bg}`}>
                <Icon className={`w-5 h-5 shrink-0 ${color}`} />
                <div>
                  <p className={`text-xs font-medium ${color}`}>{label}</p>
                  {loading ? <Skeleton className="h-6 w-6 mt-0.5" /> : <p className={`text-lg font-bold ${color}`}>{value}</p>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Main Content + Detail Panel Layout ── */}
      <div className="flex gap-4 relative">
        {/* Document List */}
        <div className={`flex-1 min-w-0 space-y-4 transition-all duration-300 ${selectedDoc ? "lg:pr-0" : ""}`}>

          {/* Filter toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search documents by title or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {["all", "verified", "pending", "rejected"].map((st) => (
                <Button
                  key={st}
                  variant={statusFilter === st ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter(st)}
                  className="capitalize text-xs"
                >
                  {st === "all" ? "All" : st === "pending" ? "Under Review" : st.charAt(0).toUpperCase() + st.slice(1)}
                </Button>
              ))}
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={fetchVerificationData} title="Refresh">
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Document Cards */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : filteredDocuments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">No verification documents found</p>
                  <p className="text-xs text-muted-foreground mt-1">Upload your identity or land records to complete verification.</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="gap-2 mt-2">
                  <Plus className="w-4 h-4" /> Upload Document Now
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {filteredDocuments.map((doc) => {
                const typeConfig = DOCUMENT_TYPE_MAP[doc.type]
                const TypeIcon = typeConfig?.icon || FileText
                const isSelected = selectedDoc?.id === doc.id
                return (
                  <Card
                    key={doc.id}
                    className={`cursor-pointer transition-all hover:border-primary/40 hover:shadow-sm ${isSelected ? "border-primary/60 ring-1 ring-primary/30 shadow-sm" : ""}`}
                    onClick={() => setSelectedDoc(isSelected ? null : doc)}
                  >
                    <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${
                          doc.status === "verified" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : doc.status === "rejected" ? "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400"
                          : "bg-secondary text-foreground"
                        }`}>
                          <TypeIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-foreground text-sm">{doc.title}</p>
                            <StatusBadge status={doc.status} />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 capitalize">
                            <span className="font-medium text-foreground">{typeConfig?.label || doc.type.replace(/_/g, " ")}</span>
                            {doc.property && (
                              <span className="ml-2 text-primary font-medium">• {doc.property.title}</span>
                            )}
                            <span className="ml-2">• {new Date(doc.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                          </p>
                          {/* Show rejection reason preview in list */}
                          {doc.status === "rejected" && doc.rejectionReason && (
                            <div className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                              <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                              <span className="line-clamp-1">{doc.rejectionReason}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {doc.status === "rejected" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
                            onClick={(e) => { e.stopPropagation(); openReupload(doc) }}
                          >
                            <RotateCcw className="w-3 h-3" /> Re-upload
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1.5 text-xs text-muted-foreground"
                          onClick={(e) => { e.stopPropagation(); setSelectedDoc(isSelected ? null : doc) }}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? "rotate-90" : ""}`} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Legal Document Guide */}
          <Card className="mt-8 border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 text-foreground">
                <HelpCircle className="w-4 h-4 text-primary" />
                Essential Land & Property Verification Guidelines (Jharkhand & India)
              </CardTitle>
              <CardDescription className="text-xs">
                Recommended legal documents required for 100% verified property titles and clear possession clearance.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2 text-xs">
              {[
                { title: "1. Registered Sale Deed (Khabala)", desc: "Establishes legal ownership transfer with registrar stamp and registration volume/page numbers." },
                { title: "2. Khatian / Revision Survey (1932/1964)", desc: "Original ancestral land record document verifying Plot (Khesra) and Khata ownership lineage." },
                { title: "3. Mutation Slip (Dakhil Kharij / Register II)", desc: "Confirms revenue department entry updating land title in the Circle Officer (CO) records." },
                { title: "4. Non-Encumbrance Certificate (NEC)", desc: "Issued by sub-registrar confirming property is free from bank mortgages or legal disputes." },
              ].map((item) => (
                <div key={item.title} className="p-3 rounded-lg border border-border bg-secondary/30 space-y-1">
                  <p className="font-semibold text-foreground">{item.title}</p>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* ── Document Detail Panel ── */}
        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
          selectedDoc ? "w-full lg:w-[380px] shrink-0 opacity-100" : "w-0 opacity-0 pointer-events-none"
        }`}>
          {selectedDoc && (
            <Card className="sticky top-4 h-[calc(100vh-8rem)] overflow-hidden border-primary/20 shadow-md">
              <DocumentDetailPanel
                doc={selectedDoc}
                onClose={() => setSelectedDoc(null)}
                onReupload={openReupload}
              />
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
