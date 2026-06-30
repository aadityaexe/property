import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, Calendar as CalendarIcon, FileText, ChevronRight, ChevronLeft, User, Phone, Mail, Building2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { FollowUpActionModal } from './FollowUpActionModal';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/dashboard/user/shared';

export function AgentFollowUpsTab() {
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/follow-ups?pageSize=50', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setFollowUps(data.data);
      } else {
        toast.error('Failed to load follow-ups');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFollowUps();
  }, [fetchFollowUps]);

  const getStatusBadge = (status: string, scheduledAt: string) => {
    if (status === 'completed') return <Badge variant="outline" className="bg-green-100 text-green-700">Completed</Badge>;
    const isOverdue = new Date(scheduledAt) < new Date() && status === 'pending';
    if (isOverdue) return <Badge variant="outline" className="bg-red-100 text-red-700">Overdue</Badge>;
    return <Badge variant="outline" className="bg-yellow-100 text-yellow-700">Pending</Badge>;
  };

  const handleActionClick = (f: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (f.status === 'pending') {
      setSelectedItem(f);
      setIsModalOpen(true);
    } else {
      toast.info(f.outcome || 'No outcome provided');
    }
  };

  return (
    <div className="relative flex h-[calc(100vh-140px)] w-full overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
      
      {/* ─── MAIN TABLE SECTION ─── */}
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedItem ? 'md:mr-[400px]' : ''}`}>
        
        {/* Header */}
        <div className="flex-none p-4 md:p-6 border-b border-gray-100 bg-white shadow-sm z-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center">
                <CalendarIcon className="h-5 w-5 text-indigo-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  Follow-Ups
                  <Badge variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-100">{followUps.length}</Badge>
                </h1>
                <p className="text-sm text-gray-500">Manage your scheduled follow-ups with leads.</p>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={fetchFollowUps} disabled={loading}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-white/50">
          {loading ? (
            <div className="p-6 text-center text-muted-foreground">Loading follow-ups...</div>
          ) : followUps.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6">
              <EmptyState icon={CalendarIcon} title="No follow-ups"
                description="You have no scheduled follow-ups. Check your leads." />
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden flex flex-col divide-y divide-gray-100">
                {followUps.map((f) => (
                  <div 
                    key={f.id}
                    className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedItem?.id === f.id ? 'bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(f)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="font-bold text-sm text-gray-900">
                          {f.inquiry?.user?.firstName} {f.inquiry?.user?.lastName}
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 shrink-0 self-center" />
                    </div>
                    
                    <div className="flex flex-col gap-1 mt-1 border-t border-gray-50 pt-2">
                      <div className="flex justify-between items-center">
                        <span className="capitalize text-sm font-medium text-gray-700">{f.type}</span>
                        {getStatusBadge(f.status, f.scheduledAt)}
                      </div>
                      
                      <div className="flex justify-between items-center mt-1">
                        <div className="flex items-center gap-1 font-semibold text-gray-800 text-sm">
                          <CalendarIcon className="h-3.5 w-3.5 text-gray-400" />
                          {new Date(f.scheduledAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          {new Date(f.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-end mt-2">
                      {f.status === 'pending' ? (
                        <Button size="sm" onClick={(e) => handleActionClick(f, e)} className="h-8 gap-1 bg-green-600 hover:bg-green-700 shadow-sm text-xs w-full">
                          <CheckCircle className="h-3 w-3" />
                          Action
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="h-8 gap-1 shadow-sm text-xs w-full" onClick={(e) => handleActionClick(f, e)}>
                          <FileText className="h-3 w-3" />
                          Outcome
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block w-full">
                <Table>
                  <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Lead Contact</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Type</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Scheduled For</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                  <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {followUps.map((f) => (
                  <TableRow 
                    key={f.id}
                    className={`cursor-pointer transition-all duration-200 border-b border-gray-50 hover:bg-gray-50/80 ${selectedItem?.id === f.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                    onClick={() => setSelectedItem(f)}
                  >
                    <TableCell className="px-6 py-4">
                      <div className="font-bold text-sm text-gray-900">
                        {f.inquiry?.user?.firstName} {f.inquiry?.user?.lastName}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">{f.inquiry?.user?.phone || 'No phone'}</div>
                    </TableCell>
                    <TableCell className="capitalize text-sm font-medium">
                      {f.type}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-1 font-semibold text-gray-800">
                        <CalendarIcon className="h-3.5 w-3.5 text-gray-400" />
                        {new Date(f.scheduledAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        {new Date(f.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(f.status, f.scheduledAt)}</TableCell>
                    <TableCell className="text-right px-6 py-4">
                      <div className="flex justify-end gap-2">
                        {f.status === 'pending' ? (
                          <Button size="sm" onClick={(e) => handleActionClick(f, e)} className="h-8 gap-1 bg-green-600 hover:bg-green-700 shadow-sm text-xs">
                            <CheckCircle className="h-3 w-3" />
                            Action
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" className="h-8 gap-1 shadow-sm text-xs" onClick={(e) => handleActionClick(f, e)}>
                            <FileText className="h-3 w-3" />
                            Outcome
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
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
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedItem(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-bold text-gray-900 text-sm">Follow-Up Details</h3>
              </div>
              {selectedItem.status === 'pending' && (
                <Button 
                  size="sm" 
                  className="h-8 text-xs bg-green-600 hover:bg-green-700 shadow-sm gap-1.5"
                  onClick={() => setIsModalOpen(true)}
                >
                  <CheckCircle className="h-3.5 w-3.5" /> Action
                </Button>
              )}
            </div>

            {/* Panel Body */}
            <ScrollArea className="flex-1 p-0">
              <div className="p-6 space-y-6">
                
                {/* Status Block */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Status</p>
                    {getStatusBadge(selectedItem.status, selectedItem.scheduledAt)}
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1">Type</p>
                    <Badge variant="outline" className="capitalize bg-white">{selectedItem.type}</Badge>
                  </div>
                </div>

                {/* Timing */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Schedule
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Date</p>
                      <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                        <CalendarIcon className="h-3.5 w-3.5 text-gray-400" />
                        {new Date(selectedItem.scheduledAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Time</p>
                      <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-gray-400" />
                        {new Date(selectedItem.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> Lead Info
                  </h4>
                  <div className="space-y-3 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <p className="font-bold text-base text-gray-900">{selectedItem.inquiry?.user?.firstName} {selectedItem.inquiry?.user?.lastName}</p>
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{selectedItem.inquiry?.user?.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{selectedItem.inquiry?.user?.phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Property Info */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" /> Context
                  </h4>
                  <div className="bg-white p-4 border border-gray-100 rounded-xl shadow-sm">
                    <p className="font-bold text-sm text-gray-900 leading-snug">
                      {selectedItem.inquiry?.property?.title || 'General Inquiry (No specific property)'}
                    </p>
                  </div>
                </div>

                {/* Notes and Outcome */}
                {selectedItem.notes && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Agenda / Notes</h4>
                    <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {selectedItem.notes}
                      </p>
                    </div>
                  </div>
                )}
                {selectedItem.outcome && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Outcome</h4>
                    <div className="bg-green-50/50 p-4 rounded-xl border border-green-100">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {selectedItem.outcome}
                      </p>
                    </div>
                  </div>
                )}
                
              </div>
            </ScrollArea>
          </>
        )}
      </div>

      <FollowUpActionModal
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
        }}
        followUp={selectedItem}
        onSuccess={() => {
          fetchFollowUps();
          // Ideally re-fetch single item, but refresh is ok
        }}
      />
    </div>
  );
}
