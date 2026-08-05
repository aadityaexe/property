"use client"

import React, { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { AnimatedSection, StaggerChildren } from "@/components/animated"
import { Search, MapPin, BedDouble, Bath, Ruler, SlidersHorizontal, ShieldCheck, MessageSquare, Home, CheckCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PropertyCardSkeleton } from "@/components/dashboard/skeletons"
import { formatINR, generatePropertySlug } from "@/lib/utils"
import { QuickWhatsappButton } from "@/components/quick-whatsapp-button"
import { buildWhatsAppUrl } from "@/lib/whatsapp"


const propertyTypes = ["All", "Villa", "Apartment", "Land", "Commercial", "Duplex"]
const purposes = ["All", "Sale", "Rent", "Lease"]
const minSafetyLevels = [
  { label: "All Safety Levels", value: "0" },
  { label: "8.0+ High Safety", value: "8" },
  { label: "9.0+ Ultra Safe", value: "9" },
]

// Wrapping the main content in a Suspense boundary since it uses useSearchParams
function PropertiesContent() {
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [type, setType] = useState(searchParams.get("type") || "All")
  const [purpose, setPurpose] = useState(searchParams.get("purpose") || "All")
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "")
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "")
  const [beds, setBeds] = useState(searchParams.get("beds") || "")
  const [baths, setBaths] = useState(searchParams.get("baths") || "")
  const [minSafety, setMinSafety] = useState(searchParams.get("minSafety") || "0")
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProperties() {
      setLoading(true)
      try {
        let url = `/api/v1/properties?pageSize=50`
        if (type !== "All") url += `&type=${type.toLowerCase()}`
        if (purpose !== "All") url += `&purpose=${purpose.toLowerCase()}`
        if (search) url += `&search=${encodeURIComponent(search)}`
        if (minPrice) url += `&minPrice=${minPrice}`
        if (maxPrice) url += `&maxPrice=${maxPrice}`
        if (beds) url += `&beds=${beds}`
        if (baths) url += `&baths=${baths}`

        const res = await fetch(url)
        if (res.ok) {
          const json = await res.json()
          let list = json.data || []
          if (minSafety !== "0") {
            const minScore = parseFloat(minSafety)
            list = list.filter((p: any) => (p.safetyRating ?? 8.8) >= minScore)
          }
          setFiltered(list)
        }
      } catch (error) {
        console.error("Failed to fetch properties:", error)
      } finally {
        setLoading(false)
      }
    }

    const timeoutId = setTimeout(fetchProperties, 300)
    return () => clearTimeout(timeoutId)
  }, [search, type, purpose, minPrice, maxPrice, beds, baths, minSafety])

  // Track Searches for CRM Lead Intelligence
  useEffect(() => {
    if (!search && type === "All" && purpose === "All" && !minPrice && !maxPrice && !beds && !baths) return

    const trackSearch = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return // only track logged-in users

        await fetch("/api/v1/user-activity", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            action: "searched",
            details: { search, type, purpose, minPrice, maxPrice, beds, baths }
          })
        })
      } catch (e) {
        console.error("Failed to track search")
      }
    }

    const trackerTimeout = setTimeout(trackSearch, 1500) // 1.5s debounce for tracking to avoid spam
    return () => clearTimeout(trackerTimeout)
  }, [search, type, purpose, minPrice, maxPrice, beds, baths])

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:pt-32 sm:pb-12 lg:px-8">
      <AnimatedSection variant="fade-down" duration={400}>
        <div className="mb-8 sm:mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">Property Listings</h1>
          <p className="mt-2 text-base sm:text-lg text-muted-foreground font-medium">Browse verified properties across our ecosystem</p>
        </div>
      </AnimatedSection>

      {/* Filters */}
      <AnimatedSection variant="fade-up" delay={100} duration={400}>
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-border shadow-sm bg-background p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <Search className="h-5 w-5 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search by name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex gap-3">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="w-[140px] rounded-xl h-[50px] border-border font-medium">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={purpose} onValueChange={setPurpose}>
                <SelectTrigger className="w-[140px] rounded-xl h-[50px] border-border font-medium">
                  <SelectValue placeholder="Purpose" />
                </SelectTrigger>
                <SelectContent>
                  {purposes.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button
                className="rounded-xl h-[50px] px-4 gap-2 transition-colors bg-[#b85a24] hover:bg-[#9d4b1d] text-white"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <SlidersHorizontal className="h-5 w-5" />
                <span className="font-semibold text-sm">More Filters</span>
              </Button>
            </div>
          </div>
        </div>

        {showAdvanced && (
          <div className="mb-8 grid gap-5 rounded-[1.5rem] border border-border/50 shadow-sm bg-background/80 backdrop-blur-xl p-5 sm:p-6 grid-cols-2 sm:grid-cols-5">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Min Price (INR)</label>
              <Input type="number" placeholder="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="rounded-xl bg-muted/30 focus:bg-background" />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Max Price (INR)</label>
              <Input type="number" placeholder="Any" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="rounded-xl bg-muted/30 focus:bg-background" />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Min Beds</label>
              <Input type="number" placeholder="Any" value={beds} onChange={(e) => setBeds(e.target.value)} className="rounded-xl bg-muted/30 focus:bg-background" />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Min Baths</label>
              <Input type="number" placeholder="Any" value={baths} onChange={(e) => setBaths(e.target.value)} className="rounded-xl bg-muted/30 focus:bg-background" />
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Safety Rating</label>
              <Select value={minSafety} onValueChange={setMinSafety}>
                <SelectTrigger className="rounded-xl bg-muted/30 h-[40px] border-border font-medium">
                  <SelectValue placeholder="Safety" />
                </SelectTrigger>
                <SelectContent>
                  {minSafetyLevels.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </AnimatedSection>

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <PropertyCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <AnimatedSection variant="scale-up" className="py-24 text-center bg-secondary/30 rounded-[2rem] border border-dashed border-border/60">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-background shadow-sm border border-border/50 mb-6">
            <Search className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-2xl font-bold text-foreground tracking-tight">No properties found</h3>
          <p className="mt-2 text-base text-muted-foreground max-w-sm mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
          <Button variant="outline" className="mt-6 rounded-xl" onClick={() => { setSearch(''); setType('All'); setPurpose('All'); setMinPrice(''); setMaxPrice(''); setBeds(''); setBaths(''); setMinSafety('0'); }}>
            Clear Filters
          </Button>
        </AnimatedSection>
      ) : (
        <StaggerChildren
          key={`${search}-${type}-${purpose}-${minSafety}`}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variant="fade-up"
          staggerMs={80}
        >
          {filtered.map((p) => {
            const safety = (p.safetyRating ?? 8.8).toFixed(1)
            const waUrl = buildWhatsAppUrl({
              phone: p.whatsappPhone || "+919876543210",
              title: p.title,
              location: p.location,
              price: p.price,
              propertyId: p.id
            })

            return (
              <div key={p.id} className="relative group/card h-full">
                <Card className="group relative h-full rounded-2xl bg-card border border-border/40 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 overflow-hidden flex flex-col">
                  <Link href={`/properties/${generatePropertySlug(p)}`} className="absolute inset-0 z-10 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={p.title} />
                  <div className="relative h-60 sm:h-64 overflow-hidden bg-secondary/50">
                    <div className="flex relative h-full w-full items-center justify-center transition-transform duration-700 ease-out group-hover:scale-110">
                      {(p.imageUrl || p.image) ? (
                        <Image src={p.imageUrl || p.image} alt={p.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                      ) : (
                        <Home className="h-12 w-12 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>

                    <div className="absolute left-4 top-4 flex flex-col gap-1.5 items-start z-20 pointer-events-none">
                      {p.isVerified && (
                        <Badge className="gap-1.5 bg-primary/95 backdrop-blur-md text-white shadow-sm border-none px-2.5 py-1 font-bold text-xs tracking-wide">
                          <CheckCircle className="h-3 w-3" /> Verified
                        </Badge>
                      )}
                      <Badge className="gap-1 bg-emerald-600/95 backdrop-blur-md text-white shadow-sm border-none px-2.5 py-1 font-bold text-xs">
                        <ShieldCheck className="h-3.5 w-3.5" /> Safety {safety}/10
                      </Badge>
                    </div>

                    <div className="absolute right-4 top-4 flex flex-col gap-2 items-end z-20 pointer-events-none">
                      <Badge variant="secondary" className="bg-white/95 text-foreground font-bold capitalize px-3 py-1 shadow-sm border-none">{p.listingType}</Badge>
                      {p.purpose && <Badge variant="secondary" className="bg-white/95 text-foreground font-bold capitalize px-3 py-1 shadow-sm border-none">For {p.purpose}</Badge>}
                    </div>

                    {/* Price & Quick WhatsApp button */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between z-20">
                      <span className="text-3xl font-black text-white drop-shadow-md tracking-tight pointer-events-none">{formatINR(p.price)}</span>
                      <QuickWhatsappButton waUrl={waUrl} />
                    </div>
                  </div>

                  <div className="px-6 pt-5 pb-6 flex flex-col flex-1 relative z-10 pointer-events-none">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="text-xl font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-300">{p.title}</h3>
                    </div>

                    <p className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-1.5 line-clamp-1">
                      <MapPin className="h-4 w-4 shrink-0 text-primary/70" /> {p.location}
                    </p>

                    <div className="mt-auto pt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground border-t border-border/50">
                      {p.beds > 0 && <span className="flex items-center gap-1.5 bg-secondary/50 px-2.5 py-1.5 rounded-md"><BedDouble className="h-4 w-4 text-primary/70" /> {p.beds} Beds</span>}
                      {p.baths > 0 && <span className="flex items-center gap-1.5 bg-secondary/50 px-2.5 py-1.5 rounded-md"><Bath className="h-4 w-4 text-primary/70" /> {p.baths} Baths</span>}
                      {p.area && <span className="flex items-center gap-1.5 bg-secondary/50 px-2.5 py-1.5 rounded-md"><Ruler className="h-4 w-4 text-primary/70" /> {p.area} sq ft</span>}
                    </div>
                  </div>
                </Card>
              </div>
            )
          })}
        </StaggerChildren>
      )}
    </div>
  )
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="flex h-[50vh] items-center justify-center text-muted-foreground font-medium">Loading properties...</div>}>
      <PropertiesContent />
    </Suspense>
  )
}
