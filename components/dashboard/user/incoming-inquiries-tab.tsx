import { generatePropertySlug } from "@/lib/utils";
import React, { useState } from "react"
import { Users, UserCircle, ChevronRight, ChevronLeft, Phone, Mail, Building2, Calendar, FileText } from "lucide-react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState, StatusBadge } from "./shared"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface IncomingInquiriesTabProps {
  loading: boolean
  incomingInqs: any[]
  pendingInquiries: number
  interestedCounts: Record<string, number>
}

export function IncomingInquiriesTab({ loading, incomingInqs, pendingInquiries, interestedCounts }: IncomingInquiriesTabProps) {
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
              <div className="h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center">
                <Users className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  Interested People
                  {pendingInquiries > 0 && (
                    <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-0">{pendingInquiries} New</Badge>
                  )}
                </h1>
                <p className="text-sm text-gray-500">People who have inquired about your listed properties.</p>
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
          ) : incomingInqs.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              <EmptyState icon={Users} title="No interested people yet"
                description="When buyers enquire about your listings, they'll appear here." />
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {incomingInqs.map((inq) => {
                  const buyerName = inq.user ? `${inq.user.firstName ?? ""} ${inq.user.lastName ?? ""}`.trim() || inq.user.email : "Interested Buyer";
                  return (
                    <div
                      key={inq.id}
                      className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedItem?.id === inq.id ? 'bg-primary/5' : ''}`}
                      onClick={() => setSelectedItem(inq)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10">
                            <UserCircle className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-gray-900">{buyerName}</p>
                            <p className="truncate text-xs text-gray-500 font-medium mt-0.5">{inq.property?.title ?? 'Unknown Property'}</p>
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
                  )
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto w-full">
                <Table>
                <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-auto min-w-[250px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Buyer Name</TableHead>
                    <TableHead className="w-auto min-w-[250px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Property</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Date</TableHead>
                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomingInqs.map((inq) => {
                    const buyerName = inq.user ? `${inq.user.firstName ?? ""} ${inq.user.lastName ?? ""}`.trim() || inq.user.email : "Interested Buyer";
                    return (
                      <TableRow 
                        key={inq.id} 
                        className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.id === inq.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                        onClick={() => setSelectedItem(inq)}
                      >
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10">
                              <UserCircle className="h-5 w-5 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-gray-900">{buyerName}</p>
                              <p className="truncate text-xs text-gray-500">{inq.user?.email || 'No email provided'}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="min-w-0 max-w-[220px]">
                            <p className="truncate text-sm font-semibold text-gray-800">{inq.property?.title ?? 'Unknown Property'}</p>
                            <p className="truncate text-[11px] text-gray-500 mt-0.5">{inq.property?.location ?? '—'}</p>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <StatusBadge status={inq.status} />
                        </TableCell>
                        <TableCell className="py-4 text-sm text-gray-600 font-medium">
                          {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </TableCell>
                        <TableCell className="py-4 px-6 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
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
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 min-h-0 p-0">
              <div className="p-6 space-y-6">
                
                {/* Buyer Profile */}
                <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 shadow-sm">
                    <UserCircle className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {selectedItem.user ? `${selectedItem.user.firstName ?? ""} ${selectedItem.user.lastName ?? ""}`.trim() || selectedItem.user.email : "Interested Buyer"}
                    </h2>
                    <p className="text-sm font-medium text-primary mt-1">Interested Buyer</p>
                  </div>
                </div>

                {/* Contact Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Contact Information</h4>
                  <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{selectedItem.user?.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{selectedItem.user?.phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Property Involved */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Property Inquired</h4>
                  <div className="bg-white p-4 border border-gray-100 rounded-xl shadow-sm cursor-pointer hover:border-primary/30 transition-colors" onClick={() => selectedItem.property?.id && router.push(`/properties/${generatePropertySlug(selectedItem.property)}`)}>
                    <div className="flex items-start gap-3">
                      <Building2 className="h-5 w-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="font-bold text-sm text-gray-900 leading-snug">{selectedItem.property?.title ?? 'Unknown'}</p>
                        <p className="text-xs text-gray-500 mt-1">{selectedItem.property?.location ?? '—'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inquiry Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Date</p>
                    <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      {new Date(selectedItem.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Status</p>
                    <StatusBadge status={selectedItem.status} />
                  </div>
                </div>

                {/* Notes */}
                {selectedItem.notes && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> Buyer's Message
                    </h4>
                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {selectedItem.notes}
                      </p>
                    </div>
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
