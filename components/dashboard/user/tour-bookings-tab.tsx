import React, { useState } from "react"
import { Calendar, ArrowRight, ChevronRight, ChevronLeft, MapPin, FileText, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState, StatusBadge } from "./shared"

interface TourBookingsTabProps {
  loading: boolean
  tours: any[]
}

export function TourBookingsTab({ loading, tours }: TourBookingsTabProps) {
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
                <Calendar className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  My Tour Bookings
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-100">{tours.length}</Badge>
                </h1>
                <p className="text-sm text-gray-500">Manage your upcoming property tours.</p>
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
          ) : tours.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              <EmptyState icon={Calendar} title="No tour bookings yet"
                description="Book a tour on any property details page to see it listed here."
                action={
                  <Button size="sm" variant="outline" className="gap-2 h-10 px-4 rounded-xl shadow-sm hover:bg-gray-50" onClick={() => router.push("/properties")}>
                    Browse Properties <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                } 
              />
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {tours.map((t) => (
                  <div
                    key={t.id}
                    className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedItem?.id === t.id ? 'bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(t)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900">{t.property?.title ?? "—"}</p>
                        <p className="truncate text-xs text-gray-500 font-medium mt-0.5">{t.property?.location ?? "—"}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 shrink-0 self-center" />
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs font-medium text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                        {t.date}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        {t.time}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto w-full">
                <Table>
                <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-auto min-w-[250px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Property</TableHead>
                    <TableHead className="w-auto min-w-[180px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Schedule</TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tours.map((t) => (
                    <TableRow 
                      key={t.id} 
                      className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.id === t.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                      onClick={() => setSelectedItem(t)}
                    >
                      <TableCell className="px-6 py-4">
                        <div className="font-bold text-sm text-gray-900 truncate max-w-[200px]">{t.property?.title ?? "—"}</div>
                        <div className="text-xs text-gray-500 mt-0.5 truncate max-w-[200px]">{t.property?.location ?? "—"}</div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 font-semibold text-gray-800 text-sm">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          {t.date}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          {t.time}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <StatusBadge status={t.status} />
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
                <h3 className="font-bold text-gray-900 text-sm">Tour Details</h3>
              </div>
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 min-h-0 p-0">
              <div className="p-6 space-y-6">
                
                {/* Status Block */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Status</p>
                    <StatusBadge status={selectedItem.status} />
                  </div>
                </div>

                {/* Property Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Property</h4>
                  <div className="bg-white p-4 border border-gray-100 rounded-xl shadow-sm space-y-2">
                    <p className="font-bold text-sm text-gray-900 leading-snug">{selectedItem.property?.title || 'Unknown Property'}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <MapPin className="h-3.5 w-3.5" /> {selectedItem.property?.location || 'Unknown Location'}
                    </div>
                  </div>
                </div>

                {/* Schedule Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Schedule</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Date</p>
                      <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                        {selectedItem.date}
                      </p>
                    </div>
                    <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Time</p>
                      <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        {selectedItem.time}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedItem.notes && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" /> Notes
                    </h4>
                    <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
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