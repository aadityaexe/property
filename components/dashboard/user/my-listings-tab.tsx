import React, { useState } from "react"
import { Search, X, Plus, Home, MapPin, Edit, Trash2, Building2, ShieldCheck, ChevronRight, CheckCircle2, ChevronLeft } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState, StatusBadge, formatINR } from "./shared"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import Link from "next/link"

interface MyListingsTabProps {
  loading: boolean
  properties: any[]
  filteredProperties: any[]
  listingSearch: string
  setListingSearch: (val: string) => void
  listingFilter: string
  setListingFilter: (val: string) => void
  setShowAddDialog: (val: boolean) => void
  openEdit: (p: any) => void
  handleDelete: (id: string, title: string) => void
}

export function MyListingsTab({
  loading, properties, filteredProperties,
  listingSearch, setListingSearch,
  listingFilter, setListingFilter,
  setShowAddDialog, openEdit, handleDelete
}: MyListingsTabProps) {
  const [selectedItem, setSelectedItem] = useState<any | null>(null)

  return (
    <div className="relative flex h-[calc(100vh-140px)] w-full max-w-full min-w-0 overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
      
      {/* ─── MAIN TABLE SECTION ─── */}
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedItem ? 'md:mr-[400px]' : ''}`}>
        
        {/* Header */}
        <div className="flex-none p-4 md:p-6 border-b border-gray-100 bg-white shadow-sm z-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  My Listings
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-100">{properties.length}</Badge>
                </h1>
                <p className="text-sm text-gray-500">Manage your published and draft properties.</p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input placeholder="Search listings..." 
                  className="h-9 w-[200px] pl-9 bg-gray-50/50 border-gray-200 focus-visible:ring-primary/20 text-sm"
                  value={listingSearch} onChange={(e) => setListingSearch(e.target.value)} />
                {listingSearch && (
                  <button className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setListingSearch("")}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <Select value={listingFilter} onValueChange={setListingFilter}>
                <SelectTrigger className="h-9 w-[130px] bg-white border-gray-200 text-sm font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" tooltip="List a new property" className="h-9 gap-2 shadow-sm" onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4" /> List Property
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-white/50">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              {properties.length === 0 ? (
                <EmptyState icon={Building2} title="No properties listed yet"
                  description="Ready to sell or rent? List your first property on the platform today."
                  action={<Button tooltip="List a new property" className="gap-2 h-10 px-6 rounded-xl shadow-sm" onClick={() => setShowAddDialog(true)}><Plus className="h-4 w-4" /> List First Property</Button>} />
              ) : (
                <EmptyState icon={Search} title="No results found"
                  description={`We couldn't find any properties matching your current filters.`}
                  action={<Button variant="outline" size="sm" tooltip="Reset search and filters" className="h-9 rounded-lg" onClick={() => { setListingSearch(""); setListingFilter("all") }}>Clear Filters</Button>} />
              )}
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {filteredProperties.map((p) => (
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
                      <StatusBadge status={p.status} />
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-gray-100 text-gray-600">
                          {p.listingType}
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
                {filteredProperties.map((p) => (
                  <TableRow 
                    key={p.id} 
                    className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.id === p.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(p)}
                  >
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 border border-gray-200 shadow-sm">
                          {p.imageUrl
                            ? <Image src={p.imageUrl} alt={p.title} fill sizes="60px" className="object-cover" />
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
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell className="py-4 font-bold text-gray-900">
                      {formatINR(p.price)}
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-gray-100 text-gray-600">
                        {p.listingType}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 px-6 text-right">
                      <Button variant="ghost" size="icon" tooltip="View property details" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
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
                <Button variant="ghost" size="icon" tooltip="Close property details" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedItem(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-bold text-gray-900 text-sm">Property Details</h3>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" tooltip="Edit property details" className="h-8 w-8 rounded-full text-primary hover:text-primary hover:bg-primary/10" onClick={() => openEdit(selectedItem)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Link href={`/dashboard/user/properties/${selectedItem.id}/verify`}>
                  <Button variant="ghost" size="icon" tooltip="View verification status & steps" className="h-8 w-8 rounded-full text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                    <ShieldCheck className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" tooltip="Delete property listing" className="h-8 w-8 rounded-full text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => { handleDelete(selectedItem.id, selectedItem.title); setSelectedItem(null); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 min-h-0 p-0">
              <div className="relative h-48 w-full bg-gray-100">
                {selectedItem.imageUrl ? (
                  <Image src={selectedItem.imageUrl} alt={selectedItem.title} fill className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Home className="h-10 w-10 text-gray-300" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <Badge className="mb-2 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm border-0">{selectedItem.listingType} • {selectedItem.purpose}</Badge>
                  <h2 className="text-xl font-bold text-white leading-tight drop-shadow-sm">{selectedItem.title}</h2>
                </div>
              </div>

              <div className="p-6 space-y-6">
                
                {/* Status Block */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Status</p>
                    <StatusBadge status={selectedItem.status} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Price</p>
                    <p className="text-lg font-black text-primary">{formatINR(selectedItem.price)}</p>
                  </div>
                </div>

                {selectedItem.status === 'rejected' && selectedItem.rejectionReason && (
                  <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-sm">
                    <p className="font-bold text-red-800 mb-1">Rejection Reason</p>
                    <p className="text-red-600 font-medium">{selectedItem.rejectionReason}</p>
                  </div>
                )}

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
