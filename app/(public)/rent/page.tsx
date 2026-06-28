"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, CheckCircle, Search, SlidersHorizontal, ChevronDown, ChevronUp, BedDouble, Bath, Ruler } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { formatINR, generatePropertySlug } from "@/lib/utils"
import { AnimatedSection, StaggerChildren } from "@/components/animated"

export default function RentPropertiesPage() {
  const [search, setSearch] = useState("")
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
        const searchQuery = search ? `&search=${search}` : ""
        const minPriceQuery = minPrice ? `&minPrice=${minPrice}` : ""
        const maxPriceQuery = maxPrice ? `&maxPrice=${maxPrice}` : ""
        const bedsQuery = beds ? `&beds=${beds}` : ""
        const bathsQuery = baths ? `&baths=${baths}` : ""
        // Force purpose=rent
        const res = await fetch(`/api/v1/properties?purpose=rent&pageSize=50${searchQuery}${minPriceQuery}${maxPriceQuery}${bedsQuery}${bathsQuery}`)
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
  }, [search, minPrice, maxPrice, beds, baths])

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-8">
      <AnimatedSection variant="fade-down" duration={400}>
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Properties for Rent</h1>
          <p className="mt-1 text-sm sm:text-base text-muted-foreground">Find your perfect rental home across Jharkhand</p>
        </div>
      </AnimatedSection>

      {/* Filters */}
      <AnimatedSection variant="fade-up" delay={100} duration={400}>
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border shadow-sm bg-background p-3 sm:p-5">
          <div className="flex-1 flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20">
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
          <div className="mb-6 grid gap-4 rounded-xl border border-border shadow-sm bg-background p-4 sm:p-5 grid-cols-2 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Min Rent (INR)</label>
              <Input type="number" placeholder="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Max Rent (INR)</label>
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
        key={`${search}-rent`}
        className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
        variant="fade-up"
        staggerMs={80}
      >
        {filtered.map((p) => (
          <Link key={p.id} href={`/properties/${generatePropertySlug(p)}`}>
            <Card className="card-hover group h-full rounded-xl border-border shadow-sm hover:shadow-md transition-all duration-300 bg-background p-3">
              <div className="relative h-48 sm:h-52 overflow-hidden bg-secondary rounded-xl">
                <div className="flex relative h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-110">
                  {(p.imageUrl || p.image) ? (
                    <Image src={p.imageUrl || p.image} alt={p.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                  ) : (
                    <Home className="h-12 w-12 text-muted-foreground/30" />
                  )}
                </div>
                {p.isVerified && (
                  <Badge className="absolute left-3 top-3 gap-1 bg-primary text-white shadow-sm border-none">
                    <CheckCircle className="h-3 w-3" /> Raj Verified
                  </Badge>
                )}
                <div className="absolute right-3 top-3 flex flex-col gap-1 items-end">
                  <Badge variant="secondary" className="bg-white/95 text-foreground font-semibold capitalize px-2 shadow-sm border-none">{p.listingType}</Badge>
                  <Badge variant="secondary" className="bg-primary/20 text-primary-900 capitalize px-3 shadow-none border-none">For Rent</Badge>
                </div>
              </div>
              <div className="px-1 pt-4 pb-2">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {p.location}
                </p>
                <h3 className="text-lg font-bold text-foreground line-clamp-1">{p.title}</h3>
                
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground border-t border-border/40 pt-4">
                  {p.beds > 0 && <span className="flex items-center gap-1.5"><BedDouble className="h-3.5 w-3.5"/> {p.beds} Beds</span>}
                  {p.baths > 0 && <span className="flex items-center gap-1.5"><Bath className="h-3.5 w-3.5"/> {p.baths} Baths</span>}
                  {p.area && <span className="flex items-center gap-1.5"><Ruler className="h-3.5 w-3.5"/> {p.area} sq ft</span>}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-primary">{formatINR(p.price)}<span className="text-sm text-muted-foreground font-normal">/mo</span></span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </StaggerChildren>

      {!loading && filtered.length === 0 && (
        <AnimatedSection variant="scale-up" className="py-16 text-center">
          <Home className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="mt-4 text-lg font-medium text-foreground">No rental properties found</p>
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
