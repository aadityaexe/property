import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ImageUpload } from "@/components/image-upload"

// ── Shared Constants ──────────────────────────────────────────────────────────
export const LISTING_TYPES = ["villa", "apartment", "land", "commercial", "duplex"]
export const PURPOSE_TYPES = ["sale", "rent", "lease"]

export const EMPTY_FORM = {
  title: "", location: "", price: "", listingType: "apartment", purpose: "sale",
  area: "", beds: "", baths: "", imageUrl: "", imageUrls: [] as string[], description: "",
}

// ── Helpers ───────────────────────────────────────────────────────────────────
export function formatINR(amount: number) {
  if (amount >= 1_00_00_000) return `₹${(amount / 1_00_00_000).toFixed(2)} Cr`
  if (amount >= 1_00_000)    return `₹${(amount / 1_00_000).toFixed(1)} L`
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount)
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  draft:                     { bg: "bg-gray-100",  text: "text-gray-500",   dot: "bg-gray-400" },
  submitted:                 { bg: "bg-blue-50/50",   text: "text-blue-700",   dot: "bg-blue-400" },
  pending:                   { bg: "bg-amber-50/50",  text: "text-amber-700",  dot: "bg-amber-400" },
  pending_verification:      { bg: "bg-amber-50/50",  text: "text-amber-700",  dot: "bg-amber-400" },
  surveyor_assigned:         { bg: "bg-indigo-50/50", text: "text-indigo-700", dot: "bg-indigo-400" },
  verification_in_progress:  { bg: "bg-indigo-50/50", text: "text-indigo-700", dot: "bg-indigo-400" },
  verification_submitted:    { bg: "bg-purple-50/50", text: "text-purple-700", dot: "bg-purple-400" },
  admin_review:              { bg: "bg-fuchsia-50/50",text: "text-fuchsia-700",dot: "bg-fuchsia-400" },
  approved:                  { bg: "bg-green-50/50",  text: "text-green-700",  dot: "bg-green-400" },
  rejected:                  { bg: "bg-red-50/50",    text: "text-red-600",    dot: "bg-red-400" },
  new:       { bg: "bg-blue-50/50",   text: "text-blue-700",   dot: "bg-blue-400" },
  contacted: { bg: "bg-amber-50/50",  text: "text-amber-700",  dot: "bg-amber-400" },
  qualified: { bg: "bg-violet-50/50", text: "text-violet-700", dot: "bg-violet-400" },
  resolved:  { bg: "bg-green-50/50",  text: "text-green-700",  dot: "bg-green-400" },
  closed:    { bg: "bg-gray-100",  text: "text-gray-500",   dot: "bg-gray-400" },
  sold:      { bg: "bg-gray-100",  text: "text-gray-500",   dot: "bg-gray-400" },
}

export function StatusBadge({ status }: { status?: string | null }) {
  const safeStatus = status || "unknown"
  const s = STATUS_STYLES[safeStatus.toLowerCase()] ?? { bg: "bg-secondary", text: "text-foreground", dot: "bg-muted-foreground" }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider ${s.bg} ${s.text} ring-1 ring-inset ring-${s.text.replace('text-', '')}/10`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot} shadow-sm`} />
      {safeStatus.replace(/_/g, ' ')}
    </span>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, colorClass, loading, sub }: {
  label: string; value: string | number; icon: React.ElementType
  colorClass: string; loading: boolean; sub?: string
}) {
  const textColor = colorClass.split(' ').find(c => c.startsWith('text-')) || 'text-primary';
  const bgColor = colorClass.split(' ').find(c => c.startsWith('bg-')) || 'bg-primary/10';

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/60 p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:bg-white/80">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full ${bgColor} blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-70`} />
      
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">{label}</p>
          {loading ? (
            <div className="mt-1.5 h-8 w-24 rounded-lg bg-muted/60 animate-pulse" />
          ) : (
            <p className="mt-1 text-2xl font-black tracking-tight text-slate-800 drop-shadow-sm">{value}</p>
          )}
          {sub && !loading && <p className="mt-1 text-xs font-medium text-muted-foreground">{sub}</p>}
        </div>
        
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${bgColor} ${textColor} border border-white/60 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}>
          <Icon className="h-5 w-5 drop-shadow-sm" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }: {
  icon: React.ElementType; title: string; description: string; action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6 bg-secondary/30 rounded-2xl border border-dashed border-border/60">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-background shadow-sm border border-border/50">
        <Icon className="h-7 w-7 text-muted-foreground/50" />
      </div>
      <p className="text-lg font-bold text-foreground tracking-tight">{title}</p>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground/80 leading-relaxed">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

// ── Property Form Fields ──────────────────────────────────────────────────────
export function PropertyFields({ f, setF }: { f: typeof EMPTY_FORM; setF: (v: typeof EMPTY_FORM) => void }) {
  return (
    <div className="grid gap-5 py-3">
      <div className="flex flex-col gap-2">
        <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Property Title *</Label>
        <Input placeholder="e.g. 3BHK Premium Villa in Ranchi" value={f.title} className="h-11 bg-background"
          onChange={(e) => setF({ ...f, title: e.target.value })} required />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Location *</Label>
          <Input placeholder="City, State" value={f.location} className="h-11 bg-background"
            onChange={(e) => setF({ ...f, location: e.target.value })} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Price (INR) *</Label>
          <Input type="number" placeholder="0" value={f.price} className="h-11 bg-background"
            onChange={(e) => setF({ ...f, price: e.target.value })} required />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Beds</Label>
          <Input type="number" placeholder="0" value={f.beds} className="h-11 bg-background text-center"
            onChange={(e) => setF({ ...f, beds: e.target.value })} />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Baths</Label>
          <Input type="number" placeholder="0" value={f.baths} className="h-11 bg-background text-center"
            onChange={(e) => setF({ ...f, baths: e.target.value })} />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Area (sq ft)</Label>
          <Input type="number" placeholder="0" value={f.area} className="h-11 bg-background text-center"
            onChange={(e) => setF({ ...f, area: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Listing Type *</Label>
          <Select value={f.listingType} onValueChange={(v) => setF({ ...f, listingType: v })}>
            <SelectTrigger className="h-11 bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              {LISTING_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Purpose *</Label>
          <Select value={f.purpose} onValueChange={(v) => setF({ ...f, purpose: v })}>
            <SelectTrigger className="h-11 bg-background"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PURPOSE_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="p-5 rounded-xl border border-border bg-secondary/20 space-y-5 mt-2">
        <ImageUpload value={f.imageUrl} onChange={(url) => setF({ ...f, imageUrl: url })}
          folder="properties" label="Main Cover Image (Required)" />
        <div className="flex flex-col gap-2 pt-2 border-t border-border/50">
          <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Additional Gallery Images (Max 5)</Label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-1">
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
      </div>
      
      <div className="flex flex-col gap-2 mt-2">
        <Label className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Detailed Description</Label>
        <Textarea placeholder="Describe your property, features, and neighborhood…" value={f.description}
          className="bg-background min-h-[120px] resize-y"
          onChange={(e) => setF({ ...f, description: e.target.value })} />
      </div>
    </div>
  )
}
