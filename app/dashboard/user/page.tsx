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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { StaggerChildren } from "@/components/animated"

import { StatCard, PropertyFields, formatINR, EMPTY_FORM } from "@/components/dashboard/user/shared"
import { SavedPropertiesTab } from "@/components/dashboard/user/saved-properties-tab"
import { SentInquiriesTab } from "@/components/dashboard/user/sent-inquiries-tab"
import { IncomingInquiriesTab } from "@/components/dashboard/user/incoming-inquiries-tab"
import { MyListingsTab } from "@/components/dashboard/user/my-listings-tab"
import { TourBookingsTab } from "@/components/dashboard/user/tour-bookings-tab"
import { ActivityLogTab } from "@/components/dashboard/user/activity-log-tab"
import { NotificationsTab } from "@/components/dashboard/user/notifications-tab"
import { ProfileTab } from "@/components/dashboard/user/profile-tab"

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
          const res = await apiFetch("/api/v1/user-alerts")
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
    const res = await apiFetch("/api/v1/user-alerts", {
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
          <SavedPropertiesTab loading={loading} savedProps={savedProps} />
        </TabsContent>

        {/* ── My Inquiries (sent) ───────────────────────────────────── */}
        <TabsContent value="sent-inquiries">
          <SentInquiriesTab loading={loading} sentInquiries={sentInquiries} />
        </TabsContent>

        {/* ── Incoming Inquiries (seller) ───────────────────────────── */}
        <TabsContent value="incoming-inquiries">
          <IncomingInquiriesTab loading={loading} incomingInqs={incomingInqs} pendingInquiries={stats.pendingInquiries} interestedCounts={interestedCounts} />
        </TabsContent>

        {/* ── My Listings ───────────────────────────────────────────── */}
        <TabsContent value="properties">
          <MyListingsTab loading={loading} properties={properties} filteredProperties={filteredProperties}
            listingSearch={listingSearch} setListingSearch={setListingSearch}
            listingFilter={listingFilter} setListingFilter={setListingFilter}
            setShowAddDialog={setShowAddDialog} openEdit={openEdit} handleDelete={handleDelete} />
        </TabsContent>

        {/* ── Activity Feed ─────────────────────────────────────────── */}
        <TabsContent value="activity">
          <ActivityLogTab loading={loading} activityFeed={activityFeed} />
        </TabsContent>

        {/* ── Tour Bookings Tab ────────────────────────────────────── */}
        <TabsContent value="tours">
          <TourBookingsTab loading={loading} tours={tours} />
        </TabsContent>

        {/* ── Govt Services Tab ────────────────────────────────────────── */}
        <TabsContent value="govt-requests">
          <UserGovtRequestsTab />
        </TabsContent>

        {/* ── Notifications Tab ────────────────────────────────────── */}
        <TabsContent value="notifications">
          <NotificationsTab loading={loading} notifications={notifications} handleMarkNotificationRead={handleMarkNotificationRead} />
        </TabsContent>

        {/* ── Profile Tab ─────────────────────────────────────────── */}
        <TabsContent value="profile">
          <ProfileTab user={user} profileForm={profileForm} setProfileForm={setProfileForm}
            handleUpdateProfile={handleUpdateProfile} profileSaving={profileSaving} load={load} />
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