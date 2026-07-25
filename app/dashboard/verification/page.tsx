"use client"

import { useEffect, useState } from "react"
import { ShieldCheck, Upload, FileCheck, CheckCircle, Clock, X, Search, FileText, Landmark, Award, Building, ExternalLink, Plus, Filter, AlertCircle, HelpCircle } from "lucide-react"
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

const navItems = [
  { label: "KYC Details", href: "/dashboard/verification", icon: FileCheck },
  { label: "Documents", href: "/dashboard/verification", icon: FileText },
  { label: "Background Check", href: "/dashboard/verification", icon: ShieldCheck },
  { label: "Certificates", href: "/dashboard/verification", icon: Award },
]

const DOCUMENT_TYPES = [
  { value: "aadhaar", label: "Aadhaar Card (Identity KYC)", category: "KYC" },
  { value: "pan", label: "PAN Card (Financial Identification)", category: "KYC" },
  { value: "registry_deed", label: "Registered Sale Deed / Title Deed", category: "Property Title" },
  { value: "khatian", label: "Khatian Record (1932 / 1964 / CS / RS)", category: "Land Record" },
  { value: "mutation_cert", label: "Mutation Certificate (Dakhil Kharij)", category: "Government" },
  { value: "lpc", label: "Land Possession Certificate (LPC)", category: "Government" },
  { value: "tax_receipt", label: "Holding Tax / Lagan Receipt", category: "Tax & Dues" },
  { value: "encumbrance_cert", label: "Non-Encumbrance Certificate (NEC)", category: "Legal Safety" },
]

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

async function apiFetch(url: string, options: RequestInit = {}) {
  const token = getToken()
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  return res.json()
}

export default function VerificationPage() {
  const [data, setData] = useState<{
    documents: any[]
    stats: { total: number; verified: number; pending: number; rejected: number; progress: number; trustTier: string }
  } | null>(null)
  
  const [loading, setLoading] = useState(true)
  const [userProperties, setUserProperties] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Upload Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formTitle, setFormTitle] = useState("")
  const [formType, setFormType] = useState("aadhaar")
  const [formUrl, setFormUrl] = useState("")
  const [formPropertyId, setFormPropertyId] = useState<string | null>(null)

  const fetchVerificationData = async () => {
    try {
      const res = await apiFetch("/api/v1/verification")
      if (res.success) {
        setData(res.data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserProperties = async () => {
    try {
      const res = await apiFetch("/api/v1/user/properties")
      if (res.success && res.data) {
        setUserProperties(res.data)
      }
    } catch (err) {}
  }

  useEffect(() => {
    fetchVerificationData()
    fetchUserProperties()
  }, [])

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim()) {
      toast.error("Please enter a document title.")
      return
    }
    if (!formUrl.trim()) {
      toast.error("Please enter a valid document file URL or link.")
      return
    }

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
        fetchVerificationData()
      } else {
        toast.error(res.message || "Failed to submit document.")
      }
    } catch (err) {
      toast.error("Network error while submitting document.")
    } finally {
      setUploading(false)
    }
  }

  const stats = data?.stats ?? { total: 0, verified: 0, pending: 0, rejected: 0, progress: 0, trustTier: "Bronze" }
  const documents = data?.documents ?? []

  // Filter documents
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) || doc.type.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 gap-1"><CheckCircle className="w-3 h-3" /> Verified</Badge>
      case "pending":
        return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 gap-1"><Clock className="w-3 h-3" /> Under Review</Badge>
      case "rejected":
        return <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 gap-1"><X className="w-3 h-3" /> Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <DashboardShell navItems={navItems} title="Identity & Document Verification Center" description="Submit and track your KYC identity & property legal title verification documents.">
      
      {/* Top Banner Card */}
      <Card className="mb-6 border-primary/20 bg-gradient-to-r from-primary/10 via-background to-primary/5 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Verification Trust Score</h2>
                  <p className="text-xs text-muted-foreground">Complete document verification to unlock verified seller badge and priority property listings.</p>
                </div>
              </div>
              
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">Verification Progress</span>
                  <span className="text-primary font-mono">{stats.progress}% Completed</span>
                </div>
                <Progress value={stats.progress} className="h-2.5 bg-secondary" />
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
              <div className="text-center md:text-right">
                <p className="text-xs text-muted-foreground font-medium">Current Trust Rank</p>
                <Badge className="mt-1 bg-gradient-to-r from-amber-500 to-emerald-600 text-white font-bold text-xs uppercase px-3 py-1">
                  <Award className="w-3.5 h-3.5 mr-1" />
                  {stats.trustTier} Level
                </Badge>
              </div>

              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 shadow-md hover:scale-[1.02] transition-transform">
                    <Plus className="w-4 h-4" /> Upload Document
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-foreground">
                      <Upload className="w-5 h-5 text-primary" />
                      Submit Document for Verification
                    </DialogTitle>
                    <DialogDescription>
                      Upload identity KYC or property land title records for official verification.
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
                        <SelectTrigger>
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {DOCUMENT_TYPES.map((dt) => (
                            <SelectItem key={dt.value} value={dt.value}>
                              {dt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {userProperties.length > 0 && (
                      <div className="space-y-1.5">
                        <Label htmlFor="doc-prop">Link to Property (Optional)</Label>
                        <Select value={formPropertyId || "none"} onValueChange={setFormPropertyId}>
                          <SelectTrigger>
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
                        placeholder="https://cloudinary.com/... or document file URL"
                        value={formUrl}
                        onChange={(e) => setFormUrl(e.target.value)}
                      />
                      <p className="text-[11px] text-muted-foreground">Supported file formats: PDF, JPG, PNG, WEBP (Max 15MB)</p>
                    </div>

                    <DialogFooter className="pt-2">
                      <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                        Cancel
                      </Button>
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
            <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background/50">
              <FileCheck className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Total Documents</p>
                <p className="text-lg font-bold text-foreground">{stats.total}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Verified</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{stats.verified}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">Under Review</p>
                <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{stats.pending}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border border-rose-500/20 bg-rose-500/5">
              <X className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              <div>
                <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">Rejected</p>
                <p className="text-lg font-bold text-rose-700 dark:text-rose-300">{stats.rejected}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content & Filter Toolbar */}
      <div className="space-y-4">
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

          <div className="flex items-center gap-2">
            {["all", "verified", "pending", "rejected"].map((st) => (
              <Button
                key={st}
                variant={statusFilter === st ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(st)}
                className="capitalize text-xs"
              >
                {st}
              </Button>
            ))}
          </div>
        </div>

        {/* Document Cards List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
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
            {filteredDocuments.map((doc) => (
              <Card key={doc.id} className="hover:border-primary/40 transition-colors">
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-lg bg-secondary text-foreground shrink-0 mt-0.5">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-foreground text-sm">{doc.title}</p>
                        {getStatusBadge(doc.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 capitalize">
                        Category: <strong className="text-foreground">{doc.type.replace(/_/g, " ")}</strong>
                        {doc.property && (
                          <span className="ml-2 font-medium text-primary">
                            • Linked Property: {doc.property.title}
                          </span>
                        )}
                        <span className="ml-2">• Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {doc.url && (
                      <Button variant="outline" size="sm" asChild className="gap-1.5 text-xs">
                        <a href={doc.url} target="_blank" rel="noreferrer">
                          <ExternalLink className="w-3.5 h-3.5" /> View File
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Legal Document Guide Accordion */}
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
            <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-1">
              <p className="font-semibold text-foreground">1. Registered Sale Deed (Khabala)</p>
              <p className="text-muted-foreground">Establishes legal ownership transfer with registrar stamp and registration volume/page numbers.</p>
            </div>
            <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-1">
              <p className="font-semibold text-foreground">2. Khatian / Revision Survey (1932/1964)</p>
              <p className="text-muted-foreground">Original ancestral land record document verifying Plot (Khesra) and Khata ownership lineage.</p>
            </div>
            <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-1">
              <p className="font-semibold text-foreground">3. Mutation Slip (Dakhil Kharij / Register II)</p>
              <p className="text-muted-foreground">Confirms revenue department entry updating land title in the Circle Officer (CO) records.</p>
            </div>
            <div className="p-3 rounded-lg border border-border bg-secondary/30 space-y-1">
              <p className="font-semibold text-foreground">4. Non-Encumbrance Certificate (NEC)</p>
              <p className="text-muted-foreground">Issued by sub-registrar confirming property is free from bank mortgages or legal disputes.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  )
}
