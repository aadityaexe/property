'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Network, RefreshCw, UserCheck, Search, MoreHorizontal, MapPin, User, Calendar, X, Building, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { LeadAssignmentModal } from './LeadAssignmentModal';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

export function AssignmentsTab() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const PAGE_SIZE = 15;

  const loadAssignments = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/leads/assign?${p}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setAssignments(json.data);
        setTotal(json.total);
        if (selectedItem) {
          const updated = json.data.find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } catch (err) {
      toast.error('Failed to load assignments');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [page, selectedItem]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const filteredAssignments = assignments.filter(assignment => {
    const s = search.toLowerCase();
    const leadUser = assignment.inquiry?.user;
    const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'guest';
    const agentName = `${assignment.agent?.firstName || ''} ${assignment.agent?.lastName || ''}`.toLowerCase();
    const propertyTitle = assignment.inquiry?.property?.title?.toLowerCase() || '';
    
    return leadName.toLowerCase().includes(s) || agentName.includes(s) || propertyTitle.includes(s);
  });

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredAssignments.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredAssignments.map((i) => i.id)));
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  return (
    <div className="flex h-full w-full max-w-full flex-col min-w-0 gap-6 p-1 pb-10">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Lead Assignments</h1>
          <p className="text-sm text-gray-500 mt-1">Manage distribution of leads to agents.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadAssignments()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={() => setIsModalOpen(true)}>
            <UserCheck className="mr-2 h-4 w-4" /> New Assignment
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedItem ? 'lg:mr-[400px]' : ''}`}>
          
          {/* Search Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by lead name, agent, or property..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Lead Details</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Assigned Agent</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={6} />
                ) : filteredAssignments.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No assignments found.</TableCell></TableRow>
                ) : filteredAssignments.map((assignment) => {
                  const isSelected = selectedIds.has(assignment.id);
                  const isPanelOpenForThis = selectedItem?.id === assignment.id;

                  const leadUser = assignment.inquiry?.user;
                  const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'Guest';
                  const propertyTitle = assignment.inquiry?.property?.title || 'Unknown Property';

                  return (
                    <TableRow 
                      key={assignment.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(assignment)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{leadName}</span>
                          <span className="text-xs text-gray-500 truncate mt-0.5 flex items-center gap-1">
                            <Building className="h-3 w-3" />
                            {propertyTitle}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-sm text-gray-900 truncate">
                            {assignment.agent?.firstName} {assignment.agent?.lastName}
                          </span>
                          <span className="text-xs text-gray-500 truncate mt-0.5">
                            {assignment.agent?.email}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${
                          assignment.status === 'active' ? 'bg-[#e6f6ee] text-[#00a85a]' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {assignment.status}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span>{new Date(assignment.assignedAt).toLocaleDateString('en-IN')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedItem(assignment)}>View Details</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {loading ? (
              <CardSkeleton />
            ) : filteredAssignments.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No assignments found.</div>
            ) : filteredAssignments.map((assignment) => {
              const isSelected = selectedIds.has(assignment.id);
              const isPanelOpenForThis = selectedItem?.id === assignment.id;
              
              const leadUser = assignment.inquiry?.user;
              const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'Guest';
              const propertyTitle = assignment.inquiry?.property?.title || 'Unknown Property';
              
              return (
                <div 
                  key={assignment.id} 
                  onClick={() => setSelectedItem(assignment)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{leadName}</span>
                        <span className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                          <Building className="h-3 w-3 shrink-0" />
                          <span className="truncate max-w-[180px]">{propertyTitle}</span>
                        </span>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedItem(assignment)}>View Details</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="font-medium truncate">{assignment.agent?.firstName} {assignment.agent?.lastName}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                        assignment.status === 'active' ? 'bg-[#e6f6ee] text-[#00a85a]' : 'bg-gray-100 text-gray-600'
                      }`}>{assignment.status}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span>{new Date(assignment.assignedAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 p-4 gap-4 bg-gray-50/30">
            <span className="text-xs text-gray-500 font-medium">
              Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, total)} of {total} assignments
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white">
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white">
                Next
              </Button>
            </div>
          </div>

        </div>

        {/* ─── Right Sidebar: Assignment Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Assignment Details</h3>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Status & Date */}
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${
                    selectedItem.status === 'active' ? 'bg-[#e6f6ee] text-[#00a85a]' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {selectedItem.status}
                  </span>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(selectedItem.assignedAt).toLocaleString('en-IN')}
                  </div>
                </div>

                {/* Assignment Flow */}
                <div className="relative py-4">
                  <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-100"></div>
                  
                  {/* Lead Info */}
                  <div className="relative flex gap-4 items-start mb-8">
                    <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0 z-10 ring-4 ring-white">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="pt-1">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Lead</h4>
                      <p className="font-bold text-gray-900 text-sm">
                        {selectedItem.inquiry?.user ? `${selectedItem.inquiry.user.firstName || ''} ${selectedItem.inquiry.user.lastName || ''}`.trim() || selectedItem.inquiry.user.email : 'Guest'}
                      </p>
                      {selectedItem.inquiry?.user?.phone && (
                        <p className="text-sm text-gray-600 mt-1">{selectedItem.inquiry.user.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Agent Info */}
                  <div className="relative flex gap-4 items-start mb-8">
                    <div className="h-10 w-10 rounded-full bg-[#e6f6ee] flex items-center justify-center shrink-0 z-10 ring-4 ring-white">
                      <UserCheck className="h-5 w-5 text-[#00a85a]" />
                    </div>
                    <div className="pt-1">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Assigned Agent</h4>
                      <p className="font-bold text-gray-900 text-sm">
                        {selectedItem.agent?.firstName} {selectedItem.agent?.lastName}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{selectedItem.agent?.email}</p>
                    </div>
                  </div>

                  {/* Assigned By Info */}
                  <div className="relative flex gap-4 items-start">
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 z-10 ring-4 ring-white">
                      <Network className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="pt-1">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Assigned By</h4>
                      <p className="font-bold text-gray-900 text-sm">
                        {selectedItem.assignedBy?.firstName ? `${selectedItem.assignedBy.firstName} ${selectedItem.assignedBy.lastName}` : 'System Auto-Assignment'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Property Context */}
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <Building className="h-3.5 w-3.5" />
                    Related Property
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="font-semibold text-sm text-gray-900 mb-1">{selectedItem.inquiry?.property?.title || 'Unknown Property'}</p>
                    <p className="text-xs text-gray-500 line-clamp-2">{selectedItem.inquiry?.property?.description || 'No description available.'}</p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    <Button className="w-full h-9 bg-gray-100 hover:bg-gray-200 text-gray-700" onClick={() => setIsModalOpen(true)}>
                      Reassign Lead
                    </Button>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      <LeadAssignmentModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        onSuccess={loadAssignments} 
      />
    </div>
  );
}
