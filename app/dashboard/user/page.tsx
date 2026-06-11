"use client"

import { useEffect, useState, useMemo, Suspense } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import Image from "next/image"
import {
  Home, Plus, MessageSquare, Eye, Trash2, Edit,
  CheckCircle, Heart, MapPin, Headphones,
  TrendingUp, Building2, Inbox, Send, BadgeIndianRupee,
  Search, ArrowRight, UserCircle, RefreshCw, X, BedDouble, Bath, Ruler,
  Bell, Calendar, FileText, Activity, Users,
} from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UserGovtRequestsTab } from "@/components/user-govt-requests"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { ImageUpload } from "@/components/image-upload"
import { AnimatedSection, StaggerChildren } from "@/components/animated"

// navItems removed — DashboardShell auto-generates role-based nav

const LISTING_TYPES = ["villa", "apartment", "land", "commercial", "duplex"]
const PURPOSE_TYPES = ["sale", "rent", "lease"]

const EMPTY_FORM = {
  title: "", location: "", price: "", listingType: "apartment", purpose: "sale",
  area: "", beds: "", baths: "", imageUrl: "", imageUrls: [] as string[], description: "",
}

// ── Helpers ───────────────────────────────────────────────────────────────────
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

function formatINR(amount: number) {
  if (amount >= 1_00_00_000) return `₹${(amount / 1_00_00_000).toFixed(2)} Cr`
  if (amount >= 1_00_000)    return `₹${(amount / 1_00_000).toFixed(1)} L`
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount)
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  draft:                     { bg: "bg-gray-100",  text: "text-gray-500",   dot: "bg-gray-400" },
  submitted:                 { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-400" },
  pending:                   { bg: "bg-amber-50",  text: "text-amber-700",  dot: "bg-amber-400" },
  pending_verification:      { bg: "bg-amber-50",  text: "text-amber-700",  dot: "bg-amber-400" },
  surveyor_assigned:         { bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-400" },
  verification_in_progress:  { bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-400" },
  verification_submitted:    { bg: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-400" },
  admin_review:              { bg: "bg-fuchsia-50",text: "text-fuchsia-700",dot: "bg-fuchsia-400" },
  approved:                  { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-400" },
  rejected:                  { bg: "bg-red-50",    text: "text-red-600",    dot: "bg-red-400" },
  new:       { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-400" },
  contacted: { bg: "bg-amber-50",  text: "text-amber-700",  dot: "bg-amber-400" },
  qualified: { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-400" },
  resolved:  { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-400" },
  closed:    { bg: "bg-gray-100",  text: "text-gray-500",   dot: "bg-gray-400" },
  sold:      { bg: "bg-gray-100",  text: "text-gray-500",   dot: "bg-gray-400" },
}

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] ?? { bg: "bg-secondary", text: "text-foreground", dot: "bg-muted-foreground" }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status.replace(/_/g, ' ')}
    </span>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, colorClass, loading, sub }: {
  label: string; value: string | number; icon: React.ElementType
  colorClass: string; loading: boolean; sub?: string
}) {
  return (
    <Card className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="mt-1.5 h-7 w-20" />
            ) : (
              <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{value}</p>
            )}
            {sub && !loading && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${colorClass}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ icon: Icon, title, description, action }: {
  icon: React.ElementType; title: string; description: string; action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-6">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
        <Icon className="h-6 w-6 text-muted-foreground/60" />
      </div>
      <p className="font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ── Property Form Fields ──────────────────────────────────────────────────────
function PropertyFields({ f, setF }: { f: typeof EMPTY_FORM; setF: (v: typeof EMPTY_FORM) => void }) {
  return (
    <div className="grid gap-4 py-2">
      <div className="flex flex-col gap-1.5">
        <Label>Property Title *</Label>
        <Input placeholder="e.g. 3BHK Villa in Ranchi" value={f.title}
          onChange={(e) => setF({ ...f, title: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>Location *</Label>
          <Input placeholder="City, State" value={f.location}
            onChange={(e) => setF({ ...f, location: e.target.value })} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Price (INR) *</Label>
          <Input type="number" placeholder="0" value={f.price}
            onChange={(e) => setF({ ...f, price: e.target.value })} required />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>Beds</Label>
          <Input type="number" placeholder="0" value={f.beds}
            onChange={(e) => setF({ ...f, beds: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Baths</Label>
          <Input type="number" placeholder="0" value={f.baths}
            onChange={(e) => setF({ ...f, baths: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Area (sq ft)</Label>
          <Input type="number" placeholder="0" value={f.area}
            onChange={(e) => setF({ ...f, area: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>Listing Type *</Label>
          <Select value={f.listingType} onValueChange={(v) => setF({ ...f, listingType: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {LISTING_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Purpose *</Label>
          <Select value={f.purpose} onValueChange={(v) => setF({ ...f, purpose: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PURPOSE_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <ImageUpload value={f.imageUrl} onChange={(url) => setF({ ...f, imageUrl: url })}
        folder="properties" label="Main Property Image" />
      <div className="flex flex-col gap-1.5">
        <Label>Additional Images (Max 5)</Label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {f.imageUrls.map((url, idx) => (
            <ImageUpload key={idx} value={url} folder="properties" compact
              onChange={(newUrl) => {
                const arr = [...f.imageUrls]
                if (newUrl) arr[idx] = newUrl; else arr.splice(idx, 1)
                setF({ ...f, imageUrls: arr })
              }} />
          ))}
          {f.imageUrls.length < 5 && (
            <ImageUpload value="" folder="properties" compact
              onChange={(url) => { if (url) setF({ ...f, imageUrls: [...f.imageUrls, url] }) }} />
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Description</Label>
        <Textarea placeholder="Describe your property…" value={f.description}
          onChange={(e) => setF({ ...f, description: e.target.value })} rows={3} />
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
function UserDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const tabParam = searchParams.get("tab")
  const actionParam = searchParams.get("action")
  const { user } = useAuth()

  const [activeTab, setActiveTab] = useState("saved")

  useEffect(() => {
    if (tabParam) {
      const validTabs = ["saved", "sent-inquiries", "incoming-inquiries", "properties", "tours", "notifications", "profile", "activity"]
      if (validTabs.includes(tabParam)) {
        setActiveTab(tabParam)
      }
    }
  }, [tabParam])

  useEffect(() => {
    if (actionParam === "add-property") {
      setShowAddDialog(true)
      const newParams = new URLSearchParams(searchParams.toString())
      newParams.delete("action")
      router.replace(`${pathname}?${newParams.toString()}`, { scroll: false })
    }
  }, [actionParam, pathname, router, searchParams])

  const [stats, setStats] = useState({
    savedProperties: 0, sentInquiries: 0,
    totalProperties: 0, activeProperties: 0, soldProperties: 0, pendingProperties: 0,
    totalListingValue: 0, incomingInquiries: 0, pendingInquiries: 0,
  })
  const [savedProps, setSavedProps]       = useState<any[]>([])
  const [sentInquiries, setSentInquiries] = useState<any[]>([])
  const [incomingInqs, setIncomingInqs]   = useState<any[]>([])
  const [interestedCounts, setInterestedCounts] = useState<Record<string, number>>({})
  const [loadedTabs, setLoadedTabs]       = useState<string[]>([])
  const [properties, setProperties]       = useState<any[]>([])
  const [activityFeed, setActivityFeed]   = useState<any[]>([])
  const [loading, setLoading]             = useState(true)
  const [refreshing, setRefreshing]       = useState(false)
  const [startingChat, setStartingChat]   = useState(false)

  const [tours, setTours]                 = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [profile, setProfile]             = useState<any | null>(null)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileForm, setProfileForm]     = useState({
    firstName: "", lastName: "", phone: "", bio: "", avatarUrl: "", bankDetails: "",
    licenseNumber: "", brokerageName: "", address: "", city: "", state: "", zipCode: "", country: "",
  })

  // Add / Edit property
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM })
  const [callbackForm, setCallbackForm]   = useState({ phone: '', preferredTime: '', address: '' })
  const [saving, setSaving]               = useState(false)
  const [editProp, setEditProp]           = useState<any | null>(null)
  const [editForm, setEditForm]           = useState({ ...EMPTY_FORM })
  const [editSaving, setEditSaving]       = useState(false)

  // Inquiry actions
  const [updatingInq, setUpdatingInq]     = useState<string | null>(null)

  // Listings filter / search
  const [listingSearch, setListingSearch] = useState("")
  const [listingFilter, setListingFilter] = useState("all")

  const filteredProperties = useMemo(() => {
    let list = properties
    if (listingFilter !== "all") list = list.filter((p) => p.status === listingFilter)
    if (listingSearch.trim()) {
      const q = listingSearch.toLowerCase()
      list = list.filter((p) => p.title?.toLowerCase().includes(q) || p.location?.toLowerCase().includes(q))
    }
    return list
  }, [properties, listingSearch, listingFilter])

  // ── Lazy Loading Tab Data ──────────────────────────────────────────────────
  async function loadDashboardStats(silent = false) {
    try {
      const dashRes = await apiFetch("/api/v1/user/dashboard")
      if (dashRes.success) setStats(dashRes.data)
    } catch (err) {
      console.error("Failed to load dashboard stats:", err)
    }
  }

  async function loadTabData(tab: string, force = false) {
    if (loadedTabs.includes(tab) && !force) return;
    try {
      switch (tab) {
        case "saved": {
          const res = await apiFetch("/api/v1/user/saved-properties")
          if (res.success) setSavedProps(res.data)
          break;
        }
        case "sent-inquiries": {
          const res = await apiFetch("/api/v1/user/inquiries?type=outgoing")
          if (res.success) setSentInquiries(res.data)
          break;
        }
        case "incoming-inquiries": {
          const res = await apiFetch("/api/v1/user/inquiries?type=incoming")
          if (res.success) {
            setIncomingInqs(res.data)
            if (res.interestedCounts) {
              setInterestedCounts(res.interestedCounts)
            }
          }
          break;
        }
        case "properties": {
          const res = await apiFetch("/api/v1/user/properties")
          if (res.success) setProperties(res.data)
          break;
        }
        case "tours": {
          const res = await apiFetch("/api/v1/tours")
          if (res.success) setTours(res.data)
          break;
        }
        case "notifications": {
          const res = await apiFetch("/api/v1/notifications")
          if (res.success) setNotifications(res.data)
          break;
        }
        case "profile": {
          const res = await apiFetch("/api/v1/user/profile")
          if (res.success && res.data) {
            setProfile(res.data)
            const d = res.data;
            const p = d.profile || {};
            setProfileForm({
              firstName: d.firstName || "",
              lastName: d.lastName || "",
              phone: d.phone || "",
              bio: p.bio || "",
              avatarUrl: p.avatarUrl || "",
              bankDetails: p.bankDetails || "",
              licenseNumber: p.licenseNumber || "",
              brokerageName: p.brokerageName || "",
              address: p.address || "",
              city: p.city || "",
              state: p.state || "",
              zipCode: p.zipCode || "",
              country: p.country || "",
            })
          }
          break;
        }
        case "activity": {
          const res = await apiFetch("/api/v1/user/activity")
          if (res.success) setActivityFeed(res.data)
          break;
        }
      }
      setLoadedTabs((prev) => [...prev, tab])
    } catch (err) {
      console.error(`Failed to load data for tab ${tab}:`, err)
    }
  }

  async function load(silent = false) {
    if (silent) setRefreshing(true); else setLoading(true)
    try {
      await Promise.all([
        loadDashboardStats(true),
        loadTabData(activeTab, true)
      ])
    } catch (err) {
      console.error(err)
      toast.error("Failed to load dashboard data.")
    } finally {
      setLoading(false); setRefreshing(false)
    }
  }

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault(); setProfileSaving(true)
    const res = await apiFetch("/api/v1/user/profile", { method: "PUT", body: JSON.stringify(profileForm) })
    setProfileSaving(false)
    if (res.success) {
      toast.success("Profile updated successfully!")
      load(true)
    } else {
      toast.error(res.message ?? "Failed to update profile.")
    }
  }

  async function handleMarkNotificationRead(id: string) {
    const res = await apiFetch("/api/v1/notifications", {
      method: "PUT",
      body: JSON.stringify({ id, read: true })
    })
    if (res.success) {
      toast.success("Notification marked as read")
      load(true)
    } else {
      toast.error("Failed to update notification")
    }
  }

  // Load stats and default tab on mount
  useEffect(() => {
    async function init() {
      setLoading(true)
      await Promise.all([
        loadDashboardStats(true),
        loadTabData("saved", true)
      ])
      setLoading(false)
    }
    init()
  }, [])

  // Lazy load data when active tab changes
  useEffect(() => {
    loadTabData(activeTab)
  }, [activeTab])

  // Sync activeTab with URL changes from the sidebar
  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  // ── Actions ───────────────────────────────────────────────────────────────
  async function handleContactSupport() {
    setStartingChat(true)
    const res = await apiFetch("/api/v1/chat/initiate", { method: "POST", body: JSON.stringify({ targetRole: "admin" }) })
    setStartingChat(false)
    if (res.success) router.push("/dashboard/chat")
    else toast.error("Failed to initiate chat. Please try again.")
  }

  async function handleAddProperty(e: React.FormEvent) {
    e.preventDefault(); setSaving(true)
    const res = await apiFetch("/api/v1/user/properties", { method: "POST", body: JSON.stringify(addForm) })
    setSaving(false)
    if (res.success) { 
      toast.success("Property listed successfully!"); 
      setShowAddDialog(false); 
      setAddForm({ ...EMPTY_FORM }); 
      loadTabData("properties", true); 
      loadDashboardStats(); 
    }
    else toast.error(res.message ?? "Failed to list property.")
  }

  async function handleRequestListing(e: React.FormEvent) {
    e.preventDefault(); setSaving(true)
    const msg = `Property Listing Request.\nTime: ${callbackForm.preferredTime}\nAddress/Notes: ${callbackForm.address}`;
    const res = await apiFetch("/api/v1/contact", { 
      method: "POST", 
      body: JSON.stringify({ name: user?.name ?? 'User', email: user?.email, phone: callbackForm.phone, type: "Callback", message: msg }) 
    })
    setSaving(false)
    if (res.success) { 
      toast.success("Callback requested! Our team will contact you to list your property."); 
      setShowAddDialog(false); 
      setCallbackForm({ phone: '', preferredTime: '', address: '' }); 
    }
    else toast.error(res.message ?? "Failed to request callback.")
  }

  function openEdit(p: any) {
    setEditProp(p)
    setEditForm({
      title: p.title || "", location: p.location || "", price: String(p.price || ""),
      listingType: p.listingType || "apartment", purpose: p.purpose || "sale", area: String(p.area || ""),
      beds: String(p.beds || ""), baths: String(p.baths || ""),
      imageUrl: p.imageUrl || "", imageUrls: p.imageUrls || [], description: p.description || "",
    })
  }

  async function handleEditProperty(e: React.FormEvent) {
    e.preventDefault(); if (!editProp) return; setEditSaving(true)
    const res = await apiFetch(`/api/v1/user/properties/${editProp.id}`, { method: "PUT", body: JSON.stringify(editForm) })
    setEditSaving(false)
    if (res.success) { toast.success("Property updated!"); setEditProp(null); loadTabData("properties", true); loadDashboardStats(); }
    else toast.error(res.message ?? "Failed to update property.")
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    const res = await apiFetch(`/api/v1/user/properties/${id}`, { method: "DELETE" })
    if (res.success) { toast.success("Property deleted."); loadTabData("properties", true); loadDashboardStats(); }
    else toast.error(res.message ?? "Failed to delete.")
  }

  async function handleUpdateInquiryStatus(id: string, status: string) {
    setUpdatingInq(id)
    const res = await apiFetch(`/api/v1/user/inquiries/${id}`, { method: "PUT", body: JSON.stringify({ status }) })
    setUpdatingInq(null)
    if (res.success) { toast.success(`Inquiry marked as ${status}.`); load(true) }
    else toast.error(res.message ?? "Failed to update inquiry.")
  }

  // ── Greeting ──────────────────────────────────────────────────────────────
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
  const firstName = user?.name?.split(" ")[0] ?? "there"

  // ── View mode: overview (no tab param) vs section (specific tab) ─────────────
  const isOverview = !tabParam

  // ── Section title map ─────────────────────────────────────────────────────────
  const sectionTitles: Record<string, { label: string; icon: React.ElementType }> = {
    "saved":               { label: "Saved Properties",  icon: Heart },
    "sent-inquiries":      { label: "My Inquiries",       icon: Send },
    "incoming-inquiries":  { label: "Incoming Inquiries", icon: Inbox },
    "properties":          { label: "My Listings",        icon: Building2 },
    "tours":               { label: "Tour Bookings",      icon: Calendar },
    "notifications":       { label: "Notifications",      icon: Bell },
    "profile":             { label: "My Profile",         icon: UserCircle },
    "activity":            { label: "Activity Log",       icon: Activity },
  }
  const currentSection = sectionTitles[activeTab]

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <DashboardShell title="My Dashboard">

      {/* Welcome banner — overview only */}
      {isOverview && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{greeting}, {firstName}! 👋</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Your personal property dashboard — buy, sell, and manage properties all in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => load(true)} disabled={refreshing}>
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={handleContactSupport} disabled={startingChat}>
              <Headphones className="h-3.5 w-3.5" />
              {startingChat ? "Connecting…" : "Support"}
            </Button>
          </div>
        </div>
      )}

      {/* Section header — shown when navigating to a specific tab */}
      {!isOverview && currentSection && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <currentSection.icon className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{currentSection.label}</h1>
            <p className="text-xs text-muted-foreground">My Dashboard › {currentSection.label}</p>
          </div>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => router.push('/dashboard/user')}>
              ← Overview
            </Button>
          </div>
        </div>
      )}

      {/* All Stats — overview only */}
      {isOverview && (
        <div className="mb-1">
          <div className="mb-3 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Seller / Listing Overview</span>
          </div>
          <StaggerChildren className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" variant="fade-up" staggerMs={50}>
            <StatCard label="My Listings"        value={stats.totalProperties}
              icon={Home}              colorClass="bg-primary/10 text-primary"        loading={loading}
              sub={`${stats.activeProperties} active · ${stats.pendingProperties} pending`} />
            <StatCard label="Total Listing Value" value={loading ? "—" : formatINR(stats.totalListingValue)}
              icon={BadgeIndianRupee}  colorClass="bg-emerald-500/10 text-emerald-600" loading={loading}
              sub="Sum of active listings" />
            <StatCard label="Incoming Inquiries"  value={stats.incomingInquiries}
              icon={Inbox}             colorClass="bg-orange-500/10 text-orange-600"   loading={loading}
              sub={`${stats.pendingInquiries} new / unread`} />
            <StatCard label="Properties Sold"     value={stats.soldProperties}
              icon={TrendingUp}        colorClass="bg-violet-500/10 text-violet-600"  loading={loading} />
          </StaggerChildren>
        </div>
      )}

      {/* Separator between stat sections */}
      {isOverview && <Separator className="my-5" />}

      {/* Buyer Stats — overview only */}
      {isOverview && (
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Buyer / Inquiry Overview</span>
          </div>
          <StaggerChildren className="grid gap-4 sm:grid-cols-2" variant="fade-up" staggerMs={50}>
            <StatCard label="Saved Properties" value={stats.savedProperties}
              icon={Heart}  colorClass="bg-rose-500/10 text-rose-600"  loading={loading} />
            <StatCard label="Inquiries Sent"   value={stats.sentInquiries}
              icon={Send}   colorClass="bg-sky-500/10 text-sky-600"    loading={loading} />
          </StaggerChildren>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value)
        router.push(`/dashboard/user?tab=${value}`, { scroll: false })
      }}>



        {/* ── Saved Properties ──────────────────────────────────────── */}
        <TabsContent value="saved">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1,2,3].map((i) => <Skeleton key={i} className="h-60 w-full rounded-xl" />)}
            </div>
          ) : savedProps.length === 0 ? (
            <EmptyState icon={Heart} title="No saved properties yet"
              description="Browse properties and save the ones you love to compare later."
              action={<Button size="sm" variant="outline" className="gap-1.5" onClick={() => router.push("/properties")}>Browse Properties <ArrowRight className="h-3.5 w-3.5" /></Button>} />
          ) : (
            <StaggerChildren className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" variant="fade-up" staggerMs={100}>
              {savedProps.map((p) => (
                <Card key={p.id} className="card-hover group h-full rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 bg-background p-3">
                  <div className="relative h-44 sm:h-48 bg-secondary overflow-hidden rounded-xl">
                    <div className="flex relative h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-110">
                      {p.imageUrl
                        ? <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                        : <Home className="h-12 w-12 text-muted-foreground/30" />
                      }
                    </div>
                    <div className="absolute top-2 right-2"><StatusBadge status={p.status ?? "active"} /></div>
                  </div>
                  <div className="px-1 pt-4 pb-2">
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {p.location}
                    </p>
                    <h3 className="text-lg font-bold text-foreground line-clamp-1">{p.title}</h3>
                    {(p.beds || p.baths || p.area) && (
                      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground border-t border-border/40 pt-4">
                        {p.beds  && <span className="flex items-center gap-1.5"><BedDouble className="h-3.5 w-3.5" />{p.beds} Beds</span>}
                        {p.baths && <span className="flex items-center gap-1.5"><Bath      className="h-3.5 w-3.5" />{p.baths} Baths</span>}
                        {p.area  && <span className="flex items-center gap-1.5"><Ruler     className="h-3.5 w-3.5" />{p.area} sqft</span>}
                      </div>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-2xl font-black text-primary">{formatINR(p.price)}</span>
                      <Button size="sm" className="h-8 gap-1.5 text-xs rounded-xl shadow-sm" onClick={() => router.push(`/properties/${p.id}`)}>
                        View <ArrowRight className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </StaggerChildren>
          )}
        </TabsContent>

        {/* ── My Inquiries (sent) ───────────────────────────────────── */}
        <TabsContent value="sent-inquiries" className="animate-fade-in">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">Inquiries You've Sent</CardTitle>
            </CardHeader>
            {loading ? (
              <div className="space-y-3 p-4">{[1,2,3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : sentInquiries.length === 0 ? (
              <EmptyState icon={Send} title="No inquiries sent yet"
                description="When you inquire about a property, it'll show up here."
                action={<Button size="sm" variant="outline" className="gap-1.5" onClick={() => router.push("/properties")}>Browse Properties <ArrowRight className="h-3.5 w-3.5" /></Button>} />
            ) : (
              <div className="overflow-x-auto">
                <div className="md:hidden flex flex-col divide-y">
                  {sentInquiries.map((inq) => (
                    <div key={inq.id} className="p-4 space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex flex-col">
                          <p className="font-semibold text-sm text-foreground">{inq.property?.title ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">{inq.property?.location ?? "—"}</p>
                        </div>
                        <StatusBadge status={inq.status} />
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-bold">{inq.property?.price ? formatINR(inq.property.price) : "—"}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <Table className="hidden md:table">
                  <TableHeader>
                    <TableRow className="bg-secondary/30">
                      <TableHead className="min-w-[200px]">Property</TableHead>
                      <TableHead className="min-w-[150px]">Location</TableHead>
                      <TableHead className="min-w-[120px]">Price</TableHead>
                      <TableHead className="min-w-[100px]">Status</TableHead>
                      <TableHead className="min-w-[120px]">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sentInquiries.map((inq) => (
                      <TableRow key={inq.id} className="hover:bg-secondary/20">
                        <TableCell className="max-w-40 truncate font-medium">{inq.property?.title ?? "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{inq.property?.location ?? "—"}</TableCell>
                        <TableCell className="text-sm font-medium">{inq.property?.price ? formatINR(inq.property.price) : "—"}</TableCell>
                        <TableCell><StatusBadge status={inq.status} /></TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── Incoming Inquiries (seller) ───────────────────────────── */}
        <TabsContent value="incoming-inquiries" className="animate-fade-in">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex-row items-center justify-between space-y-0 border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">Interested People</CardTitle>
              {stats.pendingInquiries > 0 && (
                <Badge className="border-0 bg-orange-50 text-orange-700">{stats.pendingInquiries} new</Badge>
              )}
            </CardHeader>
            {loading ? (
              <div className="space-y-3 p-4">{[1,2,3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
            ) : incomingInqs.length === 0 ? (
              <EmptyState icon={Users} title="No interested people yet"
                description="When buyers enquire about your listings, they'll appear here." />
            ) : (
              <div className="p-4 grid gap-4 lg:grid-cols-2">
                {/* Group inquiries by property for the new view */}
                {Object.entries(
                  incomingInqs.reduce((acc, inq) => {
                    const propId = inq.propertyId;
                    if (!acc[propId]) acc[propId] = { property: inq.property, inquiries: [] };
                    acc[propId].inquiries.push(inq);
                    return acc;
                  }, {} as Record<string, { property: any, inquiries: any[] }>)
                ).map(([propId, data]: [string, any]) => (
                  <Card key={propId} className="overflow-hidden border border-border/50 shadow-sm">
                    <div className="bg-secondary/30 px-4 py-3 border-b flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold text-sm truncate max-w-[200px]">{data.property?.title || "Unknown Property"}</h4>
                        <p className="text-xs text-muted-foreground">{data.property?.location || ""}</p>
                      </div>
                      <Badge variant="secondary" className="font-bold">
                        {interestedCounts[propId] || data.inquiries.length} Interested
                      </Badge>
                    </div>
                    <div className="divide-y max-h-[300px] overflow-y-auto">
                      {data.inquiries.map((inq: any) => {
                        const buyerName = inq.user ? `${inq.user.firstName ?? ""} ${inq.user.lastName ?? ""}`.trim() || "Interested Buyer" : "Interested Buyer";
                        return (
                          <div key={inq.id} className="flex items-center justify-between p-3 hover:bg-secondary/10">
                            <div className="flex items-center gap-3">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                <UserCircle className="h-4 w-4 text-primary" />
                              </div>
                              <span className="text-sm font-medium">{buyerName}</span>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── My Listings ───────────────────────────────────────────── */}
        <TabsContent value="properties" className="animate-fade-in">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b px-4 py-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-sm font-semibold">
                  My Listings
                  {properties.length > 0 && <span className="ml-1.5 text-xs font-normal text-muted-foreground">({properties.length})</span>}
                </CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search…" className="h-8 w-40 pl-8 pr-7 text-xs"
                      value={listingSearch} onChange={(e) => setListingSearch(e.target.value)} />
                    {listingSearch && (
                      <button className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setListingSearch("")}>
                        <X className="h-3 w-3 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                  <Select value={listingFilter} onValueChange={setListingFilter}>
                    <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="sold">Sold</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" className="gap-1 h-8 text-xs shrink-0" onClick={() => setShowAddDialog(true)}>
                    <Plus className="h-3.5 w-3.5" /> List Property
                  </Button>
                </div>
              </div>
            </CardHeader>

            {loading ? (
              <div className="space-y-3 p-4">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : filteredProperties.length === 0 ? (
              properties.length === 0 ? (
                <EmptyState icon={Building2} title="No properties listed yet"
                  description="Request a callback to list your first property."
                  action={<Button size="sm" className="gap-1.5" onClick={() => setShowAddDialog(true)}><Plus className="h-4 w-4" /> List First Property</Button>} />
              ) : (
                <EmptyState icon={Search} title="No results"
                  description={`Nothing matches your current filters.`}
                  action={<Button variant="outline" size="sm" onClick={() => { setListingSearch(""); setListingFilter("all") }}>Clear Filters</Button>} />
              )
            ) : (
              <div className="overflow-x-auto">
                <div className="md:hidden flex flex-col gap-4">
                  {filteredProperties.map((p) => (
                    <div key={p.id} className="p-4 space-y-4 rounded-xl bg-background border border-border shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                          {p.imageUrl
                            ? <Image src={p.imageUrl} alt={p.title} fill sizes="60px" className="object-cover" />
                            : <div className="flex h-full items-center justify-center"><Home className="h-4 w-4 text-muted-foreground/30" /></div>
                          }
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{p.title}</p>
                          <p className="flex items-center gap-0.5 text-xs text-muted-foreground">
                            <MapPin className="h-2.5 w-2.5 shrink-0" /><span className="truncate">{p.location}</span>
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Price</p>
                          <p className="font-bold text-sm">{formatINR(p.price)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Details</p>
                          <p className="text-xs">
                            {[p.beds && `${p.beds} Beds`, p.baths && `${p.baths} Baths`, p.area && `${p.area} sqft`].filter(Boolean).join(" · ") || "—"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={p.status} />
                          <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase">{p.listingType} - {p.purpose}</span>
                        </div>
                        
                        {p.status === 'rejected' && p.rejectionReason && (
                          <div className="mt-2 text-[11px] bg-red-50 text-red-600 p-2 rounded-md border border-red-100 w-full col-span-2">
                            <strong>Rejection Reason:</strong> {p.rejectionReason}
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary" onClick={() => openEdit(p)} title="Edit">
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(p.id, p.title)} title="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Table className="hidden md:table">
                  <TableHeader>
                    <TableRow className="bg-secondary/30">
                      <TableHead className="min-w-[250px]">Property</TableHead>
                      <TableHead className="min-w-[120px]">Status</TableHead>
                      <TableHead className="min-w-[120px]">Price</TableHead>
                      <TableHead className="min-w-[150px]">Details</TableHead>
                      <TableHead className="min-w-[100px]">Type</TableHead>
                      <TableHead className="text-right min-w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProperties.map((p) => (
                      <TableRow key={p.id} className="hover:bg-secondary/20">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                              {p.imageUrl
                                ? <Image src={p.imageUrl} alt={p.title} fill sizes="40px" className="object-cover" />
                                : <div className="flex h-full items-center justify-center"><Home className="h-4 w-4 text-muted-foreground/30" /></div>
                              }
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-44 truncate text-sm font-medium">{p.title}</p>
                              <p className="flex items-center gap-0.5 text-xs text-muted-foreground">
                                <MapPin className="h-2.5 w-2.5 shrink-0" /><span className="truncate">{p.location}</span>
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                        <TableCell className="font-semibold">{formatINR(p.price)}</TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {[p.beds && `${p.beds} Beds`, p.baths && `${p.baths} Baths`, p.area && `${p.area} sqft`].filter(Boolean).join(" · ") || "—"}
                        </TableCell>
                        <TableCell>
                          <span className="rounded-md bg-secondary px-2 py-0.5 text-xs capitalize">{p.listingType} - {p.purpose}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary" onClick={() => openEdit(p)} title="Edit">
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(p.id, p.title)} title="Delete">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── Activity Feed ─────────────────────────────────────────── */}
        <TabsContent value="activity" className="animate-fade-in">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
            </CardHeader>
            {loading ? (
              <div className="space-y-4 p-4">
                {[1,2,3,4,5].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-1.5 pt-1">
                      <Skeleton className="h-3.5 w-48" />
                      <Skeleton className="h-3 w-72" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activityFeed.length === 0 ? (
              <EmptyState icon={Activity} title="No activity yet"
                description="Your actions — inquiries, tours, listings, and notifications — will appear here." />
            ) : (
              <StaggerChildren className="divide-y" variant="fade-right" staggerMs={40}>
                {activityFeed.map((item, idx) => {
                  const Icon = {
                    notification:      Bell,
                    tour_booking:      Calendar,
                    inquiry_sent:      Send,
                    inquiry_received:  Inbox,
                    property_listed:   Building2,
                    document:          FileText,
                  }[item.type as string] ?? Activity

                  const iconColor = {
                    notification:      "bg-blue-50 text-blue-600",
                    tour_booking:      "bg-violet-50 text-violet-600",
                    inquiry_sent:      "bg-sky-50 text-sky-600",
                    inquiry_received:  "bg-orange-50 text-orange-600",
                    property_listed:   "bg-emerald-50 text-emerald-600",
                    document:          "bg-amber-50 text-amber-600",
                  }[item.type as string] ?? "bg-secondary text-muted-foreground"

                  return (
                    <div key={item.id} className="flex items-start gap-3 px-4 py-3.5 hover:bg-secondary/30 transition-colors">
                      {/* Timeline dot + icon */}
                      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconColor}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium leading-snug text-foreground">{item.title}</p>
                          {item.status && <StatusBadge status={item.status} />}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                        {item.meta && (
                          <p className="mt-0.5 flex items-center gap-0.5 text-[11px] text-muted-foreground/70">
                            <MapPin className="h-2.5 w-2.5 shrink-0" />{item.meta}
                          </p>
                        )}
                      </div>

                      {/* Time */}
                      <time className="mt-0.5 shrink-0 text-[11px] text-muted-foreground/60 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </time>
                    </div>
                  )
                })}
              </StaggerChildren>
            )}
          </Card>
        </TabsContent>

        {/* ── Tour Bookings Tab ────────────────────────────────────── */}
        <TabsContent value="tours">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">My Tour Bookings</CardTitle>
            </CardHeader>
            {loading ? (
              <div className="space-y-3 p-4">{[1,2,3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : tours.length === 0 ? (
              <EmptyState icon={Calendar} title="No tour bookings yet"
                description="Book a tour on any property details page to see it listed here."
                action={<Button size="sm" variant="outline" className="gap-1.5" onClick={() => router.push("/properties")}>Browse Properties <ArrowRight className="h-3.5 w-3.5" /></Button>} />
            ) : (
              <div className="overflow-x-auto">
                <div className="md:hidden flex flex-col divide-y">
                  {tours.map((t) => (
                    <div key={t.id} className="p-4 space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex flex-col">
                          <p className="font-semibold text-sm text-foreground">{t.property?.title ?? "—"}</p>
                          <p className="text-xs text-muted-foreground">{t.property?.location ?? "—"}</p>
                        </div>
                        <StatusBadge status={t.status} />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm bg-secondary/20 p-2 rounded-md">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Date</p>
                          <p className="font-medium text-xs">{t.date}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Time</p>
                          <p className="font-medium text-xs">{t.time}</p>
                        </div>
                      </div>
                      {t.notes && (
                        <div>
                          <p className="text-xs text-muted-foreground">Notes: {t.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <Table className="hidden md:table">
                  <TableHeader>
                    <TableRow className="bg-secondary/30">
                      <TableHead className="min-w-[200px]">Property</TableHead>
                      <TableHead className="min-w-[150px]">Location</TableHead>
                      <TableHead className="min-w-[120px]">Date</TableHead>
                      <TableHead className="min-w-[100px]">Time</TableHead>
                      <TableHead className="min-w-[120px]">Status</TableHead>
                      <TableHead className="min-w-[150px]">Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tours.map((t) => (
                      <TableRow key={t.id} className="hover:bg-secondary/20">
                        <TableCell className="font-medium max-w-40 truncate">{t.property?.title ?? "—"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{t.property?.location ?? "—"}</TableCell>
                        <TableCell className="text-sm">{t.date}</TableCell>
                        <TableCell className="text-sm">{t.time}</TableCell>
                        <TableCell><StatusBadge status={t.status} /></TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-40 truncate">{t.notes || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── Govt Services Tab ────────────────────────────────────────── */}
        <TabsContent value="govt-requests">
          <UserGovtRequestsTab />
        </TabsContent>

        {/* ── Notifications Tab ────────────────────────────────────── */}
        <TabsContent value="notifications">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">System Notifications</CardTitle>
            </CardHeader>
            {loading ? (
              <div className="space-y-3 p-4">{[1,2,3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : notifications.length === 0 ? (
              <EmptyState icon={Bell} title="No notifications yet"
                description="You're all caught up! Important updates will appear here." />
            ) : (
              <div className="divide-y">
                {notifications.map((n) => (
                  <div key={n.id} className={`flex items-start justify-between gap-4 p-4 hover:bg-secondary/20 transition-colors ${!n.read ? "bg-primary/5" : ""}`}>
                    <div className="flex gap-3">
                      <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${!n.read ? "bg-primary/10 text-primary animate-pulse" : "bg-secondary text-muted-foreground"}`}>
                        <Bell className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold leading-snug text-foreground flex items-center gap-2">
                          {n.title}
                          {!n.read && <Badge variant="secondary" className="bg-primary/15 text-primary text-[10px] h-4 px-1.5">New</Badge>}
                        </h4>
                        <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                        <time className="mt-1 block text-xs text-muted-foreground/70">
                          {new Date(n.createdAt).toLocaleString("en-IN")}
                        </time>
                      </div>
                    </div>
                    {!n.read && (
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-primary shrink-0 hover:bg-primary/10"
                        onClick={() => handleMarkNotificationRead(n.id)}>
                        Mark Read
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── Profile Tab ─────────────────────────────────────────── */}
        <TabsContent value="profile">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">My Profile & Payout Settings</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="flex flex-col md:flex-row items-center gap-6 pb-4 border-b">
                  <div className="shrink-0 flex justify-center">
                    <ImageUpload
                      value={profileForm.avatarUrl}
                      onChange={(url) => setProfileForm({ ...profileForm, avatarUrl: url })}
                      folder="avatars"
                      label="Profile Picture"
                      isAvatar={true}
                    />
                  </div>
                  <div className="text-center md:text-left">
                    <h3 className="text-base font-semibold">{user?.name}</h3>
                    <p className="text-sm text-muted-foreground capitalize">{user?.role} Profile</p>
                    <p className="text-xs text-muted-foreground/80 mt-1">{user?.email}</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prof-firstName">First Name</Label>
                    <Input id="prof-firstName" value={profileForm.firstName}
                      onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prof-lastName">Last Name</Label>
                    <Input id="prof-lastName" value={profileForm.lastName}
                      onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} required />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prof-phone">Phone Number</Label>
                    <Input id="prof-phone" value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prof-bio">Bio / Professional Intro</Label>
                    <Textarea id="prof-bio" placeholder="Tell us about yourself…" value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} rows={2} />
                  </div>
                </div>

                {/* Additional Settings for Agent / Sellers */}
                {(user?.role === "agent" || user?.role === "seller") && (
                  <div className="bg-secondary/20 p-4 rounded-xl space-y-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Professional Credentials</h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="prof-license">RERA License Number</Label>
                        <Input id="prof-license" placeholder="e.g. PR/JH/12345/2026" value={profileForm.licenseNumber}
                          onChange={(e) => setProfileForm({ ...profileForm, licenseNumber: e.target.value })} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="prof-brokerage">Agency / Brokerage Name</Label>
                        <Input id="prof-brokerage" placeholder="e.g. Ranchi Realtors Ltd" value={profileForm.brokerageName}
                          onChange={(e) => setProfileForm({ ...profileForm, brokerageName: e.target.value })} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Bank / Payout Settings */}
                <div className="bg-secondary/20 p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bank Details (For Payouts & Commissions)</h4>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prof-bank">Account details (Bank, A/C No, IFSC)</Label>
                    <Textarea id="prof-bank" placeholder="e.g. State Bank of India, A/C: 1234567890, IFSC: SBIN0001234"
                      value={profileForm.bankDetails} onChange={(e) => setProfileForm({ ...profileForm, bankDetails: e.target.value })} rows={2} />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact Address</h4>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prof-address">Street Address</Label>
                    <Input id="prof-address" placeholder="123 Main St" value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
                  </div>
                  <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="prof-city">City</Label>
                      <Input id="prof-city" placeholder="Ranchi" value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="prof-state">State</Label>
                      <Input id="prof-state" placeholder="Jharkhand" value={profileForm.state}
                        onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="prof-zip">Zip / PIN Code</Label>
                      <Input id="prof-zip" placeholder="834001" value={profileForm.zipCode}
                        onChange={(e) => setProfileForm({ ...profileForm, zipCode: e.target.value })} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="prof-country">Country</Label>
                      <Input id="prof-country" placeholder="India" value={profileForm.country}
                        onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => load(true)}>Discard Changes</Button>
                  <Button type="submit" disabled={profileSaving}>{profileSaving ? "Saving…" : "Save Profile"}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add dialog */}
      <Dialog open={showAddDialog} onOpenChange={(open) => { setShowAddDialog(open); if (!open) setAddForm({ ...EMPTY_FORM }) }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>List Your Property</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddProperty}>
            <PropertyFields f={addForm} setF={setAddForm} />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Submitting…" : "List Property"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editProp} onOpenChange={(open) => !open && setEditProp(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Property</DialogTitle></DialogHeader>
          {editProp && (
            <form onSubmit={handleEditProperty}>
              <PropertyFields f={editForm} setF={setEditForm} />
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setEditProp(null)}>Cancel</Button>
                <Button type="submit" disabled={editSaving}>{editSaving ? "Saving…" : "Save Changes"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  )
}

export default function UserDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground font-medium">Loading Dashboard...</p>
        </div>
      </div>
    }>
      <UserDashboardContent />
    </Suspense>
  )
}