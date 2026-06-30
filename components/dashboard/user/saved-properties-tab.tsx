import { generatePropertySlug } from "@/lib/utils";
import React, { useState } from "react"
import { Heart, MapPin, BedDouble, Bath, Ruler, ArrowRight, Home, ChevronRight, ChevronLeft, Building2 } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState, StatusBadge, formatINR } from "./shared"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface SavedPropertiesTabProps {
  loading: boolean
  savedProps: any[]
}

export function SavedPropertiesTab({ loading, savedProps }: SavedPropertiesTabProps) {
  const router = useRouter()
  const [selectedItem, setSelectedItem] = useState<any | null>(null)

  return (
    <div className="relative flex h-[calc(100vh-140px)] w-full max-w-full min-w-0 overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
      
      {/* ─── MAIN TABLE SECTION ─── */}
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedItem ? 'md:mr-[400px]' : ''}`}>
        
        {/* Header */}
        <div className="flex-none p-4 md:p-6 border-b border-gray-100 bg-white shadow-sm z-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-rose-50 flex items-center justify-center">
                <Heart className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  Saved Properties
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-100">{savedProps.length}</Badge>
                </h1>
                <p className="text-sm text-gray-500">Properties you have shortlisted to review later.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-white/50">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : savedProps.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              <EmptyState icon={Heart} title="No saved properties yet"
                description="Browse properties and save the ones you love to compare later."
                action={
                  <Button size="sm" variant="outline" className="gap-2 h-10 px-4 rounded-xl border-border/50 shadow-sm hover:bg-secondary/50" onClick={() => router.push("/properties")}>
                    Browse Properties <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                } 
              />
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {savedProps.map((p) => (
                  <div
                    key={p.id}
                    className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedItem?.id === p.id ? 'bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(p)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100 border border-gray-200 shadow-sm">
                          {p.imageUrl
                            ? <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 80px" className="object-cover" />
                            : <div className="flex h-full items-center justify-center"><Home className="h-5 w-5 text-gray-300" /></div>
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-900">{p.title}</p>
                          <p className="flex items-center gap-1 mt-0.5 text-xs text-gray-500 font-medium truncate">
                            <MapPin className="h-3 w-3 text-gray-400 shrink-0" />
                            {p.location}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 shrink-0 self-center" />
                    </div>
                    <div className="flex items-center justify-between mt-1 pt-2 border-t border-gray-50">
                      <StatusBadge status={p.status ?? 'active'} />
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-gray-100 text-gray-600">
                          {p.listingType || 'Listing'}
                        </span>
                        <span className="text-sm font-bold text-gray-900">{formatINR(p.price)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto w-full">
                <Table>
                <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-auto min-w-[300px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Property</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Price</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Type</TableHead>
                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {savedProps.map((p) => (
                    <TableRow 
                      key={p.id} 
                      className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.id === p.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                      onClick={() => setSelectedItem(p)}
                    >
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 border border-gray-200 shadow-sm">
                            {p.imageUrl
                              ? <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 768px) 100vw, 60px" className="object-cover" />
                              : <div className="flex h-full items-center justify-center"><Home className="h-5 w-5 text-gray-300" /></div>
                            }
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-gray-900">{p.title}</p>
                            <p className="flex items-center gap-1 mt-0.5 text-xs text-gray-500 font-medium truncate">
                              <MapPin className="h-3 w-3 text-gray-400 shrink-0" />
                              {p.location}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <StatusBadge status={p.status ?? 'active'} />
                      </TableCell>
                      <TableCell className="py-4 font-bold text-gray-900">
                        {formatINR(p.price)}
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-gray-100 text-gray-600">
                          {p.listingType || 'Listing'}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 px-6 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ─── SLIDE-OVER DETAIL PANEL ─── */}
      <div 
        className={`absolute inset-y-0 right-0 w-full sm:w-[400px] bg-white border-l border-gray-100 shadow-2xl transform transition-transform duration-300 ease-in-out z-20 flex flex-col ${selectedItem ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {selectedItem && (
          <>
            {/* Panel Header */}
            <div className="flex-none flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedItem(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-bold text-gray-900 text-sm">Property Details</h3>
              </div>
              <div className="flex items-center gap-1">
                <Button 
                  size="sm" 
                  className="h-8 text-xs bg-primary hover:bg-primary/90 shadow-sm"
                  onClick={() => router.push(`/properties/${generatePropertySlug(selectedItem)}`)}
                >
                  View Listing
                </Button>
              </div>
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 min-h-0 p-0">
              <div className="relative h-48 w-full bg-gray-100">
                {selectedItem.imageUrl ? (
                  <Image src={selectedItem.imageUrl} alt={selectedItem.title} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Home className="h-10 w-10 text-gray-300" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  {selectedItem.listingType && (
                    <Badge className="mb-2 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm border-0">
                      {selectedItem.listingType} {selectedItem.purpose ? `• ${selectedItem.purpose}` : ''}
                    </Badge>
                  )}
                  <h2 className="text-xl font-bold text-white leading-tight drop-shadow-sm">{selectedItem.title}</h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                
                {/* Status Block */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Status</p>
                    <StatusBadge status={selectedItem.status ?? 'active'} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Price</p>
                    <p className="text-base sm:text-lg font-black text-primary">{formatINR(selectedItem.price)}</p>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Location</p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">{selectedItem.location}</p>
                  </div>
                  <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Area</p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">{selectedItem.area ? `${selectedItem.area} sqft` : 'N/A'}</p>
                  </div>
                  <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Bedrooms</p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">{selectedItem.beds || 'N/A'}</p>
                  </div>
                  <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Bathrooms</p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">{selectedItem.baths || 'N/A'}</p>
                  </div>
                </div>

                {/* Description */}
                {selectedItem.description && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-2 border-b border-gray-100 pb-2">Description</h4>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{selectedItem.description}</p>
                  </div>
                )}
                
              </div>
            </ScrollArea>
          </>
        )}
      </div>

    </div>
  )
}
