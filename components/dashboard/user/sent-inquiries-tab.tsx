import { generatePropertySlug } from "@/lib/utils";
import React, { useState } from "react"
import { Send, ArrowRight, ChevronRight, ChevronLeft, Calendar, FileText, Phone, Mail, Home } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState, StatusBadge, formatINR } from "./shared"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Image from "next/image"

interface SentInquiriesTabProps {
  loading: boolean
  sentInquiries: any[]
}

export function SentInquiriesTab({ loading, sentInquiries }: SentInquiriesTabProps) {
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
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Send className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  Sent Inquiries
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-100">{sentInquiries.length}</Badge>
                </h1>
                <p className="text-sm text-gray-500">Inquiries you've sent to property owners or agents.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-white/50">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : sentInquiries.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              <EmptyState icon={Send} title="No inquiries sent yet"
                description="When you inquire about a property, it'll show up here."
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
                {sentInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedItem?.id === inq.id ? 'bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(inq)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-gray-100 border border-gray-200">
                          {inq.property?.imageUrls?.[0] || inq.property?.imageUrl
                            ? <Image src={inq.property.imageUrls?.[0] || inq.property.imageUrl} alt="Property" fill sizes="(max-width: 768px) 100vw, 64px" className="object-cover" />
                            : <div className="flex h-full items-center justify-center"><Home className="h-5 w-5 text-gray-300" /></div>
                          }
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-900">{inq.property?.title ?? 'Unknown Property'}</p>
                          <p className="truncate text-xs text-gray-500">{inq.property?.location ?? '—'}</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 shrink-0 self-center" />
                    </div>
                    <div className="flex items-center justify-between mt-1 pt-2 border-t border-gray-50">
                      <StatusBadge status={inq.status} />
                      <span className="text-xs font-medium text-gray-500">
                        {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto w-full">
                <Table>
                <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-auto min-w-[280px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Property</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Date</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Notes</TableHead>
                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sentInquiries.map((inq) => (
                    <TableRow 
                      key={inq.id} 
                      className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.id === inq.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                      onClick={() => setSelectedItem(inq)}
                    >
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-gray-100 border border-gray-200">
                            {inq.property?.imageUrls?.[0] || inq.property?.imageUrl
                              ? <Image src={inq.property.imageUrls?.[0] || inq.property.imageUrl} alt="Property" fill sizes="(max-width: 768px) 100vw, 56px" className="object-cover" />
                              : <div className="flex h-full items-center justify-center"><Home className="h-4 w-4 text-gray-300" /></div>
                            }
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-gray-900">{inq.property?.title ?? 'Unknown Property'}</p>
                            <p className="truncate text-xs text-gray-500">{inq.property?.location ?? '—'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <StatusBadge status={inq.status} />
                      </TableCell>
                      <TableCell className="py-4 text-sm text-gray-600 font-medium">
                        {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </TableCell>
                      <TableCell className="py-4 text-sm text-gray-500 truncate max-w-[200px]">
                        {inq.notes || '—'}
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
                <h3 className="font-bold text-gray-900 text-sm">Inquiry Details</h3>
              </div>
              <div className="flex items-center gap-1">
                {selectedItem.property && (
                  <Button 
                    size="sm" 
                    className="h-8 text-xs bg-primary hover:bg-primary/90 shadow-sm"
                    onClick={() => router.push(`/properties/${generatePropertySlug(selectedItem.property)}`)}
                  >
                    View Property
                  </Button>
                )}
              </div>
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 min-h-0 p-6">
              
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Status</p>
                  <StatusBadge status={selectedItem.status} />
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Submitted On</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(selectedItem.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>

              {selectedItem.notes && (
                <div className="mb-8">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-blue-500" /> Your Message
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-sm text-gray-600 leading-relaxed italic">"{selectedItem.notes}"</p>
                  </div>
                </div>
              )}

              {selectedItem.property && (
                <div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Property Details</h4>
                  <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                    <div className="relative h-32 w-full bg-gray-100">
                      {selectedItem.property.imageUrl ? (
                        <Image src={selectedItem.property.imageUrl} alt={selectedItem.property.title} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center"><Home className="h-8 w-8 text-gray-300" /></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-sm font-bold text-white line-clamp-1">{selectedItem.property.title}</p>
                        <p className="text-xs text-white/90 truncate">{selectedItem.property.location}</p>
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-black text-primary">{formatINR(selectedItem.property.price)}</p>
                    </div>
                  </div>
                </div>
              )}

            </ScrollArea>
          </>
        )}
      </div>

    </div>
  )
}
