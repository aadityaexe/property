"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin } from "lucide-react"

export function PropertiesGrid({ status }: { status: string }) {
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const res = await fetch(`/api/v1/properties?status=${status}&pageSize=50`)
        const json = await res.json()
        if (json.success) {
          setProperties(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch properties:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchProps()
  }, [status])

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1,2,3].map(i => (
          <div key={i} className="h-64 animate-pulse rounded-xl bg-muted/50" />
        ))}
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-muted-foreground">
        No {status} properties found.
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {properties.map(p => (
        <Card key={p.id} className="overflow-hidden border-0 shadow-sm transition-all hover:shadow-md group">
          <div className="relative h-48 w-full overflow-hidden bg-muted">
            <img 
              src={p.imageUrl || p.imageUrls?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=400'} 
              alt={p.title} 
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            <Badge className={`absolute top-3 right-3 ${status === 'pending' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-500 hover:bg-emerald-600'} text-white shadow-sm border-0`}>
              {status}
            </Badge>
          </div>
          <CardContent className="p-5">
            <h3 className="font-semibold text-lg line-clamp-1 mb-1 text-foreground">{p.title}</h3>
            <div className="flex items-center text-muted-foreground text-sm mb-4">
              <MapPin className="h-3.5 w-3.5 mr-1 shrink-0" />
              <span className="line-clamp-1">{p.location}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Price</p>
                <p className="font-bold text-primary">₹{(p.price || 0).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Type</p>
                <p className="font-medium text-sm capitalize">{p.listingType || p.purpose || 'Property'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
