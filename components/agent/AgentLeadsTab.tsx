import React, { useState } from "react"
import { Users, ArrowRight, Eye, User, Mail, Phone, Building2, MapPin, Tag, Calendar, ChevronRight, ChevronLeft, CalendarPlus } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LeadActionModal } from "./LeadActionModal"
import { EmptyState } from "@/components/dashboard/user/shared"
import { getLeadStatusDetails } from '@/lib/constants/lead-statuses'

interface AgentLeadsTabProps {
  loading: boolean
  inquiries: any[]
  onRefresh: () => void
}

export function AgentLeadsTab({ loading, inquiries, onRefresh }: AgentLeadsTabProps) {
  const router = useRouter()
  const [selectedItem, setSelectedItem] = useState<any | null>(null)
  
  // Modal states for Follow Up action
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false)
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | undefined>(undefined)
  const [selectedLeadStatus, setSelectedLeadStatus] = useState<string>('new')
  const [selectedLeadPriority, setSelectedLeadPriority] = useState<string>('normal')

  const handleFollowUpClick = (lead: any, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedInquiryId(lead.inquiry?.id)
    setSelectedLeadStatus(lead.inquiry?.leadStatus || 'new')
    setSelectedLeadPriority(lead.inquiry?.priority || 'normal')
    setIsLeadModalOpen(true)
  }

  // When successfully followed up, refresh leads and optionally refresh the selected lead details if needed
  const handleFollowUpSuccess = () => {
    onRefresh()
    // We could ideally re-fetch the single selected lead here, but for now refreshing the list is ok.
  }

  return (
    <div className="relative flex h-[calc(100vh-140px)] w-full overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
      
      {/* ─── MAIN TABLE SECTION ─── */}
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedItem ? 'md:mr-[400px]' : ''}`}>
        
        {/* Header */}
        <div className="flex-none p-4 md:p-6 border-b border-gray-100 bg-white shadow-sm z-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  Assigned Leads
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-100">{inquiries.length}</Badge>
                </h1>
                <p className="text-sm text-gray-500">Manage and follow up with your assigned property leads.</p>
              </div>
            </div>
            <Button size="sm" variant="outline" tooltip="Refresh lead list" onClick={onRefresh} disabled={loading}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-white/50">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : inquiries.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              <EmptyState icon={Users} title="No leads assigned"
                description="You currently have no leads assigned. Check back later." />
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {inquiries.map((lead) => (
                  <div 
                    key={lead.assignmentId} 
                    className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedItem?.assignmentId === lead.assignmentId ? 'bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(lead)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-blue-50 border border-blue-100">
                          <span className="font-bold text-blue-700 text-sm">
                            {lead.customer?.name ? lead.customer.name.charAt(0).toUpperCase() : 'U'}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-900">{lead.customer?.name || 'Unknown'}</p>
                          <p className="truncate text-xs text-gray-500">{lead.customer?.phone || lead.customer?.email}</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 shrink-0 self-center" />
                    </div>
                    
                    <div className="flex flex-col gap-1 mt-1 border-t border-gray-50 pt-2">
                      <div className="flex justify-between items-center">
                        <p className="truncate text-sm font-semibold text-gray-800 max-w-[200px]">{lead.property?.title ?? 'General Inquiry'}</p>
                        <Badge variant="outline" className={`capitalize text-[11px] ${
                          lead.inquiry?.priority === 'high' ? 'bg-red-100 text-red-700' :
                          lead.inquiry?.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {lead.inquiry?.priority || 'normal'}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-[10px] text-gray-500">Assigned: {new Date(lead.assignedAt).toLocaleDateString()}</p>
                        <Badge variant="outline" className={`capitalize text-[11px] ${getLeadStatusDetails(lead.inquiry?.leadStatus).color}`}>
                          {getLeadStatusDetails(lead.inquiry?.leadStatus || lead.inquiry?.status).label}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex justify-end mt-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        tooltip="Update lead status or schedule follow-up"
                        className="h-8 gap-1 bg-white hover:bg-gray-50 shadow-sm w-full"
                        onClick={(e) => handleFollowUpClick(lead, e)}
                      >
                        Follow Up <ArrowRight className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block w-full">
                <Table>
              <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[200px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Client</TableHead>
                  <TableHead className="w-[200px] text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Property</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Priority</TableHead>
                  <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inquiries.map((lead) => (
                  <TableRow 
                    key={lead.assignmentId} 
                    className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.assignmentId === lead.assignmentId ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(lead)}
                  >
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-blue-50 border border-blue-100">
                          <span className="font-bold text-blue-700 text-sm">
                            {lead.customer?.name ? lead.customer.name.charAt(0).toUpperCase() : 'U'}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-900">{lead.customer?.name || 'Unknown'}</p>
                          <p className="truncate text-xs text-gray-500">{lead.customer?.phone || lead.customer?.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="min-w-0 max-w-[200px]">
                        <p className="truncate text-sm font-semibold text-gray-800">{lead.property?.title ?? 'General Inquiry'}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">Assigned: {new Date(lead.assignedAt).toLocaleDateString()}</p>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="outline" className={`capitalize text-[11px] ${getLeadStatusDetails(lead.inquiry?.leadStatus).color}`}>
                        {getLeadStatusDetails(lead.inquiry?.leadStatus || lead.inquiry?.status).label}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="outline" className={`capitalize text-[11px] ${
                        lead.inquiry?.priority === 'high' ? 'bg-red-100 text-red-700' :
                        lead.inquiry?.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {lead.inquiry?.priority || 'normal'}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          tooltip="Update lead status or schedule follow-up"
                          className="h-8 gap-1 bg-white hover:bg-gray-50 shadow-sm"
                          onClick={(e) => handleFollowUpClick(lead, e)}
                        >
                          Follow Up <ArrowRight className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" tooltip="View lead details" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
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
                <Button variant="ghost" size="icon" tooltip="Close lead details" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedItem(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-bold text-gray-900 text-sm">Lead Details</h3>
              </div>
              <Button 
                size="sm" 
                tooltip="Update status or schedule follow-up"
                className="h-8 text-xs bg-primary hover:bg-primary/90 shadow-sm gap-1.5"
                onClick={(e) => handleFollowUpClick(selectedItem, e)}
              >
                <CalendarPlus className="h-3.5 w-3.5" /> Action
              </Button>
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 p-0">
              <div className="p-6 space-y-6">
                
                {/* Status Block */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Status</p>
                    <Badge variant="outline" className={`capitalize ${getLeadStatusDetails(selectedItem.inquiry?.leadStatus).color}`}>
                      {getLeadStatusDetails(selectedItem.inquiry?.leadStatus || selectedItem.inquiry?.status).label}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Priority</p>
                    <Badge className={`capitalize ${
                      selectedItem.inquiry?.priority === 'high' ? 'bg-red-100 text-red-700' :
                      selectedItem.inquiry?.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {selectedItem.inquiry?.priority || 'normal'}
                    </Badge>
                  </div>
                </div>

                {/* Customer Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> Customer Info
                  </h4>
                  <div className="space-y-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <p className="font-bold text-base text-gray-900">{selectedItem.customer?.name}</p>
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{selectedItem.customer?.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{selectedItem.customer?.phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Property Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" /> Property Interest
                  </h4>
                  <div className="bg-white p-4 border border-gray-100 rounded-xl shadow-sm">
                    {selectedItem.property ? (
                      <div className="space-y-2">
                        <p className="font-bold text-sm text-gray-900 leading-snug">{selectedItem.property.title}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <MapPin className="h-3.5 w-3.5" /> {selectedItem.property.location}
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                          <div className="flex items-center gap-1 text-sm font-bold text-primary">
                            <Tag className="h-3.5 w-3.5" /> ₹{selectedItem.property.price?.toLocaleString('en-IN') || 'N/A'}
                          </div>
                          <Badge variant="secondary" className="capitalize text-[10px] bg-gray-100">
                            {selectedItem.property.listingType || 'Listing'}
                          </Badge>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">General Inquiry (No specific property)</p>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {selectedItem.inquiry?.notes && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Lead Notes</h4>
                    <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {selectedItem.inquiry.notes}
                      </p>
                    </div>
                  </div>
                )}
                
              </div>
            </ScrollArea>
          </>
        )}
      </div>

      <LeadActionModal 
        open={isLeadModalOpen}
        onOpenChange={(open) => {
          setIsLeadModalOpen(open);
          if (!open) setSelectedInquiryId(undefined);
        }}
        inquiryId={selectedInquiryId}
        currentStatus={selectedLeadStatus}
        currentPriority={selectedLeadPriority}
        onSuccess={handleFollowUpSuccess}
      />

    </div>
  )
}
