"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, CheckCircle, Search, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { formatINR } from "@/lib/utils"
import { AnimatedSection, StaggerChildren } from "@/components/animated"

const propertyTypes = ["All", "Villa", "Apartment", "Land", "Commercial", "Duplex"]

export default function PropertiesPage() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("All")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [beds, setBeds] = useState("")
  const [baths, setBaths] = useState("")
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProperties() {
      setLoading(true)
      try {
        const typeQuery = typeFilter !== "All" ? `&type=${typeFilter.toLowerCase()}` : ""
        const searchQuery = search ? `&search=${search}` : ""
        const minPriceQuery = minPrice ? `&minPrice=${minPrice}` : ""
        const maxPriceQuery = maxPrice ? `&maxPrice=${maxPrice}` : ""
        const bedsQuery = beds ? `&beds=${beds}` : ""
        const bathsQuery = baths ? `&baths=${baths}` : ""
        // Fetch up to 50 items for the frontend filtering
        const res = await fetch(`/api/v1/properties?pageSize=50${typeQuery}${searchQuery}${minPriceQuery}${maxPriceQuery}${bedsQuery}${bathsQuery}`)
        if (res.ok) {
          const json = await res.json()
          setFiltered(json.data || [])
        }
      } catch (error) {
        console.error("Failed to fetch properties:", error)
      } finally {
        setLoading(false)
      }
    }
    
    const timeoutId = setTimeout(fetchProperties, 300)
    return () => clearTimeout(timeoutId)
  }, [search, typeFilter, minPrice, maxPrice, beds, baths])

  // Track Searches for CRM Lead Intelligence
  useEffect(() => {
    if (!search && typeFilter === "All" && !minPrice && !maxPrice && !beds && !baths) return
    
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
            details: { search, typeFilter, minPrice, maxPrice, beds, baths }
          })
        })
      } catch (e) {
        console.error("Failed to track search")
      }
    }

    const trackerTimeout = setTimeout(trackSearch, 1500) // 1.5s debounce for tracking to avoid spam
    return () => clearTimeout(trackerTimeout)
  }, [search, typeFilter, minPrice, maxPrice, beds, baths])

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-8">
      <AnimatedSection variant="fade-down" duration={400}>
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Property Listings</h1>
          <p className="mt-1 text-sm sm:text-base text-muted-foreground">Browse verified properties across Jharkhand</p>
        </div>
      </AnimatedSection>

      {/* Filters */}
      <AnimatedSection variant="fade-up" delay={100} duration={400}>
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:p-4">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 transition-colors focus-within:border-primary">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search by name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
            {propertyTypes.map((t) => (
              <Button
                key={t}
                variant={typeFilter === t ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter(t)}
                className="transition-all duration-200 shrink-0 text-xs hover:scale-[1.03] active:scale-[0.97]"
              >
                {t}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="ml-auto shrink-0 gap-1 text-xs text-muted-foreground whitespace-nowrap"
            >
              Filters {showAdvanced ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </Button>
          </div>
        </div>

        {showAdvanced && (
          <div className="mb-6 grid gap-3 sm:gap-4 rounded-xl border border-border bg-card p-3 sm:p-4 grid-cols-2 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Min Price (INR)</label>
              <Input type="number" placeholder="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Max Price (INR)</label>
              <Input type="number" placeholder="Any" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Min Beds</label>
              <Input type="number" placeholder="Any" value={beds} onChange={(e) => setBeds(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Min Baths</label>
              <Input type="number" placeholder="Any" value={baths} onChange={(e) => setBaths(e.target.value)} />
            </div>
          </div>
        )}
      </AnimatedSection>

      {/* Results */}
      <StaggerChildren
        key={`${search}-${typeFilter}`}
        className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
        variant="fade-up"
        staggerMs={80}
      >
        {filtered.map((p) => (
          <Link key={p.id} href={`/properties/${p.id}`}>
            <Card className="card-hover group h-full overflow-hidden">
              <div className="relative h-48 overflow-hidden bg-secondary">
                <div className="flex relative h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-110">
                  {(p.imageUrl || p.image) ? (
                    <Image src={p.imageUrl || p.image} alt={p.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                  ) : (
                    <Home className="h-12 w-12 text-muted-foreground/30" />
                  )}
                </div>
                {p.isVerified && (
                  <Badge className="absolute left-3 top-3 gap-1 bg-primary text-primary-foreground">
                    <CheckCircle className="h-3 w-3" /> Verified
                  </Badge>
                )}
                <Badge variant="secondary" className="absolute right-3 top-3">{p.listingType}</Badge>
              </div>
              <CardContent className="p-4">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {p.location}
                </div>
                <h3 className="mt-1 text-base font-semibold text-foreground">{p.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-primary">{formatINR(p.price)}</span>
                  <span className="text-xs text-muted-foreground">{p.area}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </StaggerChildren>

      {!loading && filtered.length === 0 && (
        <AnimatedSection variant="scale-up" className="py-16 text-center">
          <Home className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="mt-4 text-lg font-medium text-foreground">No properties found</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
        </AnimatedSection>
      )}

      {loading && (
        <div className="py-16 text-center text-muted-foreground">
          Loading properties...
        </div>
      )}
    </div>
  )
}
