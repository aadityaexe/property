import { Heart, MapPin, BedDouble, Bath, Ruler, ArrowRight, Home } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { StaggerChildren } from "@/components/animated"
import { EmptyState, StatusBadge, formatINR } from "./shared"

import { PropertyCardSkeleton } from "@/components/dashboard/skeletons"

interface SavedPropertiesTabProps {
  loading: boolean
  savedProps: any[]
}

export function SavedPropertiesTab({ loading, savedProps }: SavedPropertiesTabProps) {
  const router = useRouter()

  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => <PropertyCardSkeleton key={i} />)}
      </div>
    )
  }

  if (savedProps.length === 0) {
    return (
      <EmptyState icon={Heart} title="No saved properties yet"
        description="Browse properties and save the ones you love to compare later."
        action={
          <Button size="sm" variant="outline" className="gap-2 h-10 px-4 rounded-xl border-border/50 shadow-sm hover:bg-secondary/50" onClick={() => router.push("/properties")}>
            Browse Properties <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        } 
      />
    )
  }

  return (
    <StaggerChildren className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" variant="fade-up" staggerMs={100}>
      {savedProps.map((p) => (
        <div key={p.id} className="group relative flex flex-col overflow-hidden rounded-2xl bg-card border border-border/40 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          {/* Image Section */}
          <div className="relative aspect-[4/3] bg-secondary overflow-hidden">
            <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
              {p.imageUrl ? (
                <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-secondary/50">
                  <Home className="h-12 w-12 text-muted-foreground/30" />
                </div>
              )}
            </div>
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-60" />
            
            {/* Badges */}
            <div className="absolute top-3 right-3 z-10">
              <StatusBadge status={p.status ?? "active"} />
            </div>
          </div>

          {/* Content Section */}
          <div className="flex flex-col flex-1 p-5">
            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {p.location}
            </p>
            <h3 className="text-lg font-bold text-foreground line-clamp-1 mb-4">{p.title}</h3>
            
            {/* Features */}
            {(p.beds || p.baths || p.area) && (
              <div className="mt-auto flex flex-wrap gap-4 text-xs font-medium text-muted-foreground/80 pb-4 border-b border-border/40">
                {p.beds  && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4" />{p.beds} Beds</span>}
                {p.baths && <span className="flex items-center gap-1.5"><Bath      className="h-4 w-4" />{p.baths} Baths</span>}
                {p.area  && <span className="flex items-center gap-1.5"><Ruler     className="h-4 w-4" />{p.area} sqft</span>}
              </div>
            )}
            
            {/* Footer */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-2xl font-black tracking-tight text-foreground">{formatINR(p.price)}</span>
              <Button size="sm" className="h-9 gap-1.5 text-xs rounded-xl shadow-sm transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground" onClick={() => router.push(`/properties/${p.id}`)}>
                View Details <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </StaggerChildren>
  )
}
