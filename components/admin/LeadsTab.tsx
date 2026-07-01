'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, RefreshCw, Eye, UserPlus, Users, Briefcase, CheckCircle, Clock, X, MapPin, User, Mail, Phone, Calendar, Tag, Activity, List, Grid, Download, SlidersHorizontal, FileText, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LeadAssignmentModal } from './LeadAssignmentModal';
import { AddNoteModal } from './AddNoteModal';
import { AddFollowUpModal } from './AddFollowUpModal';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';
import { LEAD_STATUSES, getLeadStatusDetails } from '@/lib/constants/lead-statuses';

export function LeadsTab() {
  const [leads, setLeads] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [stats, setStats] = useState<any>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLeadIdForAssign, setSelectedLeadIdForAssign] = useState<string | undefined>(undefined);
  
  // Note Modal State
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  
  // Follow Up Modal State
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [leadDetailsLoading, setLeadDetailsLoading] = useState(false);
  const [detailedLeadData, setDetailedLeadData] = useState<any | null>(null);

  const [pageSize, setPageSize] = useState(15);

  const loadLeads = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (status !== 'all') p.set('leadStatus', status);
      if (debouncedSearch) p.set('search', debouncedSearch);

      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/leads?${p}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setLeads(json.data);
        setTotal(json.total);
        setStats(json.stats);
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [page, pageSize, status, debouncedSearch]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    if (selectedLead?.id) {
      loadLeadDetails(selectedLead.id);
    } else {
      setDetailedLeadData(null);
    }
  }, [selectedLead]);

  const loadLeadDetails = async (id: string, showLoading = true) => {
    if (showLoading) setLeadDetailsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/leads/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setDetailedLeadData(data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (showLoading) setLeadDetailsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/leads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ leadStatus: newStatus }),
      });
      if (res.ok) {
        toast.success(`Lead status updated to ${newStatus}`);
        setLeads(prev => prev.map(l => l.id === id ? { ...l, leadStatus: newStatus, status: newStatus } : l));
        loadLeads(false);
        if (selectedLead?.id === id) {
          loadLeadDetails(id, false);
          setSelectedLead({ ...selectedLead, leadStatus: newStatus, status: newStatus });
        }
      } else {
        toast.error('Failed to update status');
      }
    } catch (e) {
      toast.error('Error updating status');
    }
  };

  const statusCls = (s: string) => {
    return getLeadStatusDetails(s).color;
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === leads.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(leads.map(l => l.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Lead Management</h1>
          <p className="text-sm text-gray-500 mt-1">Track and manage prospective buyers and inquiries</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadLeads()}>
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
          <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={() => { /* Add logic */ }}>
            <UserPlus className="mr-2 h-4 w-4" /> Add New Lead
          </Button>
        </div>
      </div>

      {/* ─── Stats Cards ─── */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { 
              label: 'Total Leads', 
              value: stats.totalLeads?.value ?? stats.totalLeads ?? 0, 
              iconBg: 'bg-[#e8f0fe]', iconColor: 'text-[#1a73e8]', icon: Users, 
              trend: stats.totalLeads?.trend ? `${stats.totalLeads.trend.isPositive ? '+' : '-'}${stats.totalLeads.trend.value}% ${stats.totalLeads.trend.label}` : 'N/A', 
              trendUp: stats.totalLeads?.trend?.isPositive ?? true 
            },
            { 
              label: 'New Leads', 
              value: stats.newLeads?.value ?? stats.newLeads ?? 0, 
              iconBg: 'bg-[#fef7e0]', iconColor: 'text-[#f29900]', icon: Clock, 
              trend: stats.newLeads?.trend ? `${stats.newLeads.trend.isPositive ? '+' : '-'}${stats.newLeads.trend.value}% ${stats.newLeads.trend.label}` : 'N/A', 
              trendUp: stats.newLeads?.trend?.isPositive ?? true 
            },
            { 
              label: 'Qualified', 
              value: stats.qualifiedLeads?.value ?? stats.qualifiedLeads ?? 0, 
              iconBg: 'bg-[#e6f4ea]', iconColor: 'text-[#1e8e3e]', icon: CheckCircle, 
              trend: stats.qualifiedLeads?.trend ? `${stats.qualifiedLeads.trend.isPositive ? '+' : '-'}${stats.qualifiedLeads.trend.value}% ${stats.qualifiedLeads.trend.label}` : 'N/A', 
              trendUp: stats.qualifiedLeads?.trend?.isPositive ?? true 
            },
            { 
              label: 'Connected', 
              value: stats.connectedLeads?.value ?? stats.connectedLeads ?? 0, 
              iconBg: 'bg-[#f3e8fd]', iconColor: 'text-[#9333ea]', icon: Briefcase, 
              trend: stats.connectedLeads?.trend ? `${stats.connectedLeads.trend.isPositive ? '+' : '-'}${stats.connectedLeads.trend.value}% ${stats.connectedLeads.trend.label}` : 'N/A', 
              trendUp: stats.connectedLeads?.trend?.isPositive ?? true 
            },
          ].map((s, i) => (
            <Card key={i} className="border border-gray-100 shadow-sm bg-white rounded-xl overflow-hidden hover:shadow-md transition-all">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-gray-500">{s.label}</span>
                    <span className="text-2xl font-bold text-gray-900">{s.value}</span>
                  </div>
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${s.iconBg}`}>
                    <s.icon className={`h-4 w-4 ${s.iconColor}`} />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {s.trendUp ? (
                    <svg className="h-3 w-3 text-[#1e8e3e]" fill="currentColor" viewBox="0 0 24 24"><path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/></svg>
                  ) : (
                    <svg className="h-3 w-3 text-[#d93025]" fill="currentColor" viewBox="0 0 24 24"><path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/></svg>
                  )}
                  <span className={`text-[11px] font-semibold ${s.trendUp ? 'text-[#1e8e3e]' : 'text-[#d93025]'}`}>{s.trend}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedLead ? 'lg:mr-[340px]' : ''}`}>
          
          {/* Tabs */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 bg-white/50">
            <div className="flex items-center gap-6 overflow-x-auto">
              {[
                { id: 'all', label: 'All Leads' },
                { id: 'new', label: 'New' },
                { id: 'contacted', label: 'Contacted' },
                { id: 'qualified', label: 'Qualified' },
                { id: 'resolved', label: 'Resolved' },
                { id: 'closed', label: 'Closed' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setStatus(tab.id); setPage(1); }}
                  className={`py-3.5 text-sm font-bold transition-all border-b-2 relative top-[1px] whitespace-nowrap ${
                    status === tab.id 
                      ? 'border-[#004733] text-[#004733]' 
                      : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search leads by name, email..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <Button variant="outline" className="h-9 px-3 bg-white text-gray-700 font-semibold border-gray-200 shadow-sm">
              <SlidersHorizontal className="mr-2 h-4 w-4 text-gray-500" />
              Filters
            </Button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Customer</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Assigned To</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Priority</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={7} />
                ) : leads.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="h-32 text-center text-gray-500">No leads found.</TableCell></TableRow>
                ) : leads.map((lead) => {
                  const isSelected = selectedIds.has(lead.id);
                  const isPanelOpenForThis = selectedLead?.id === lead.id;
                  const userName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
                  const assignedAgent = lead.leadAssignments?.[0]?.agent;

                  return (
                    <TableRow 
                      key={lead.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedLead(lead)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-gray-900">{userName}</span>
                          <span className="text-xs text-gray-500">{lead.user?.phone || lead.user?.email || 'No contact info'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col max-w-[200px]">
                          <span className="text-sm font-semibold text-gray-800 truncate">{lead.property?.title || 'General Inquiry'}</span>
                          <span className="text-xs text-gray-500 truncate">{lead.property?.location || ''}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-gray-800">
                        {assignedAgent ? `${assignedAgent.firstName} ${assignedAgent.lastName}` : <span className="text-xs text-gray-400 italic">Unassigned</span>}
                      </TableCell>
                      <TableCell className="py-4">
                        <Select 
                          value={lead.leadStatus || lead.status || 'new'} 
                          onValueChange={(val) => handleStatusChange(lead.id, val)}
                        >
                          <SelectTrigger className={`h-6 px-2 py-0 border-none rounded text-[10px] font-bold uppercase focus:ring-0 w-fit ${statusCls(lead.leadStatus || lead.status)}`} onClick={(e) => e.stopPropagation()}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {LEAD_STATUSES.map(status => (
                              <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                          lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {lead.priority || 'normal'}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedLead(lead)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setSelectedLeadIdForAssign(lead.id); setIsModalOpen(true); }}>Assign Agent</DropdownMenuItem>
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
            ) : leads.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No leads found.</div>
            ) : leads.map((lead) => {
              const isSelected = selectedIds.has(lead.id);
              const isPanelOpenForThis = selectedLead?.id === lead.id;
              const userName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
              const assignedAgent = lead.leadAssignments?.[0]?.agent;
              
              return (
                <div 
                  key={lead.id} 
                  onClick={() => setSelectedLead(lead)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{userName}</span>
                        <span className="text-[11px] text-gray-500 mt-0.5">{lead.user?.phone || lead.user?.email || 'No contact info'}</span>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedLead(lead)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setSelectedLeadIdForAssign(lead.id); setIsModalOpen(true); }}>Assign Agent</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      <span className="font-medium truncate">{lead.property?.title || 'General Inquiry'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="font-medium truncate">{assignedAgent ? `${assignedAgent.firstName} ${assignedAgent.lastName}` : 'Unassigned'}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Select 
                        value={lead.leadStatus || lead.status || 'new'} 
                        onValueChange={(val) => handleStatusChange(lead.id, val)}
                      >
                        <SelectTrigger className={`h-6 px-2 py-0 border-none rounded text-[10px] font-bold uppercase focus:ring-0 w-fit ${statusCls(lead.leadStatus || lead.status)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LEAD_STATUSES.map(status => (
                            <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide flex items-center ${
                        lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                        lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                      }`}>{lead.priority || 'normal'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} leads
            </span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === 1} onClick={() => setPage(p => p - 1)}>&lt;</Button>
              {Array.from({ length: Math.min(5, Math.ceil(total / pageSize)) }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button 
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm" 
                    className={`h-8 w-8 p-0 ${page === pageNum ? 'bg-[#004733] text-white hover:bg-[#003324] border-none' : 'text-gray-600'}`}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page * pageSize >= total} onClick={() => setPage(p => p + 1)}>&gt;</Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rows</span>
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="h-8 w-16 text-xs bg-white"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="15">15</SelectItem><SelectItem value="30">30</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar: Lead Overview ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedLead ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedLead && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Lead Overview</h3>
                <button onClick={() => setSelectedLead(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Main Info */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xl uppercase">
                      {selectedLead.user?.firstName?.[0] || selectedLead.user?.email?.[0] || 'U'}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 leading-tight">
                        {selectedLead.user ? `${selectedLead.user.firstName || ''} ${selectedLead.user.lastName || ''}`.trim() || selectedLead.user.email : 'Guest'}
                      </h2>
                      <div className="mt-1">
                        <Select 
                          value={selectedLead.leadStatus || selectedLead.status || 'new'} 
                          onValueChange={(val) => handleStatusChange(selectedLead.id, val)}
                        >
                          <SelectTrigger className={`h-6 px-2 py-0 border-none rounded text-[10px] font-bold uppercase focus:ring-0 w-fit ${statusCls(selectedLead.leadStatus || selectedLead.status)}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {LEAD_STATUSES.map(status => (
                              <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details List */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">Customer Details</div>
                  {[
                    { icon: Mail, label: 'Email', value: selectedLead.user?.email || 'N/A' },
                    { icon: Phone, label: 'Phone', value: selectedLead.user?.phone || 'N/A' },
                    { icon: Calendar, label: 'Added On', value: new Date(selectedLead.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        <item.icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </div>
                      <span className="font-medium text-gray-900 max-w-[150px] truncate">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">Property Interest</div>
                  {selectedLead.property ? (
                    <>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Property</span>
                        <span className="font-medium text-gray-900 max-w-[180px] truncate">{selectedLead.property.title}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Location</span>
                        <span className="font-medium text-gray-900">{selectedLead.property.location}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Price</span>
                        <span className="font-medium text-gray-900">₹{(selectedLead.property.price).toLocaleString('en-IN')}</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-gray-500 italic">General Inquiry (No specific property)</div>
                  )}
                </div>

                {/* Agent Assignment */}
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900">Assigned Agent</span>
                    <Button variant="link" className="text-xs text-[#004733] h-auto p-0" onClick={() => { setSelectedLeadIdForAssign(selectedLead.id); setIsModalOpen(true); }}>
                      Change
                    </Button>
                  </div>
                  {detailedLeadData?.leadAssignments?.[0]?.agent ? (
                    <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
                      <div className="h-8 w-8 rounded-full bg-[#004733] text-white flex items-center justify-center text-xs font-bold uppercase">
                        {detailedLeadData.leadAssignments[0].agent.firstName?.[0] || 'A'}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900">
                          {detailedLeadData.leadAssignments[0].agent.firstName} {detailedLeadData.leadAssignments[0].agent.lastName}
                        </span>
                        <span className="text-[10px] text-gray-500">Assigned {new Date(detailedLeadData.leadAssignments[0].assignedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ) : (
                     <div className="text-sm text-gray-500 italic">Unassigned</div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">Quick Actions</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: UserPlus, label: 'Assign', onClick: () => { setSelectedLeadIdForAssign(selectedLead.id); setIsModalOpen(true); } },
                      { icon: FileText, label: 'Add Note', onClick: () => setIsNoteModalOpen(true) },
                      { icon: Clock, label: 'Follow Up', onClick: () => setIsFollowUpModalOpen(true) },
                    ].map((action, i) => (
                      <button key={i} onClick={action.onClick} className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg border border-gray-100 bg-white hover:bg-gray-50 hover:border-gray-200 transition-all text-gray-600 group">
                        <action.icon className="h-4 w-4 group-hover:text-[#004733]" />
                        <span className="text-[9px] font-semibold text-center leading-tight">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Follow Ups */}
                <div className="border-t border-gray-100 pt-4 pb-2">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">Agent Follow-Ups</h4>
                  {leadDetailsLoading ? (
                    <div className="text-xs text-gray-400">Loading...</div>
                  ) : detailedLeadData?.followUps?.length > 0 ? (
                    <div className="space-y-3">
                      {detailedLeadData.followUps.map((fu: any) => (
                        <div key={fu.id} className="p-3 border border-gray-100 rounded-lg bg-gray-50 flex flex-col gap-2">
                          <div className="flex justify-between items-start">
                            <Badge variant="outline" className="capitalize text-[10px]">{fu.type}</Badge>
                            {fu.status === 'completed' ? (
                              <span className="text-[10px] font-bold text-[#1e8e3e]">Completed</span>
                            ) : (
                              <span className="text-[10px] font-bold text-[#f29900]">Pending</span>
                            )}
                          </div>
                          <span className="text-xs text-gray-900">{fu.notes}</span>
                          <span className="text-[10px] text-gray-500">{new Date(fu.scheduledAt).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-gray-500 italic bg-gray-50 p-3 rounded-lg border border-gray-100">No follow-ups scheduled.</div>
                  )}
                </div>

                {/* Activity Timeline */}
                <div className="border-t border-gray-100 pt-4 pb-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">Activity Timeline</h4>
                  {leadDetailsLoading ? (
                    <div className="text-xs text-gray-400">Loading timeline...</div>
                  ) : detailedLeadData?.auditLogs?.length > 0 ? (
                    <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                      {detailedLeadData.auditLogs.map((log: any) => {
                        let parsedDetails: any = {};
                        try {
                          if (log.details) parsedDetails = JSON.parse(log.details);
                        } catch (e) {}
                        
                        let actionText = log.action;
                        if (log.action === 'lead.assigned') actionText = 'Assigned to Agent';
                        if (log.action === 'lead.reassigned') actionText = 'Reassigned to Agent';
                        if (log.action === 'lead.status_changed') actionText = 'Lead Updated';
                        if (log.action === 'lead.created') actionText = 'Lead Created';
                        if (log.action === 'note.added') actionText = 'Note Added';
                        if (log.action === 'followup.created') actionText = 'Follow-Up Scheduled';

                        if (parsedDetails.agentName && (log.action === 'lead.assigned' || log.action === 'lead.reassigned')) {
                          actionText += `: ${parsedDetails.agentName}`;
                        }

                        return (
                          <div key={log.id} className="relative flex items-start group is-active">
                            <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-white bg-blue-500 text-white shadow shrink-0 ml-[2px] mt-2 z-10" />
                            <div className="w-[calc(100%-2rem)] ml-4 p-3 rounded-lg border border-gray-100 bg-white shadow-sm flex flex-col gap-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-bold text-xs text-gray-900 leading-tight">{actionText}</span>
                                <span className="text-[9px] text-gray-400 whitespace-nowrap pt-0.5">{new Date(log.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                              </div>
                              <span className="text-[10px] text-gray-500 font-medium">By {log.user ? `${log.user.firstName || ''} ${log.user.lastName || ''}`.trim() : 'System'}</span>
                              
                              {parsedDetails.notes && (
                                <div className="mt-0.5 p-2 bg-yellow-50/50 border border-yellow-100 rounded text-[10.5px] text-gray-700 leading-snug">
                                  <span className="font-semibold text-yellow-800">Note:</span> {parsedDetails.notes}
                                </div>
                              )}
                              
                              {parsedDetails.changes && (
                                <div className="mt-0.5 flex flex-wrap gap-1.5">
                                  {Object.entries(parsedDetails.changes).map(([k, v]: [string, any]) => (
                                    <div key={k} className="px-2 py-1 bg-gray-50 border border-gray-100 text-gray-600 rounded text-[10px] flex items-center gap-1">
                                      <span className="font-semibold text-gray-500 capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}:</span> 
                                      <span className="font-medium text-gray-900">{String(v)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-xs text-gray-500 italic bg-gray-50 p-3 rounded-lg border border-gray-100">No activity recorded yet.</div>
                  )}
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      <LeadAssignmentModal 
        open={isModalOpen} 
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) setSelectedLeadIdForAssign(undefined);
        }} 
        defaultInquiryId={selectedLeadIdForAssign}
        onSuccess={() => { loadLeads(false); if (selectedLead) loadLeadDetails(selectedLead.id, false); }} 
      />

      {selectedLead && (
        <>
          <AddNoteModal 
            open={isNoteModalOpen} 
            onOpenChange={setIsNoteModalOpen} 
            inquiryId={selectedLead.id} 
            onSuccess={() => loadLeadDetails(selectedLead.id, false)} 
          />
          
          <AddFollowUpModal 
            open={isFollowUpModalOpen} 
            onOpenChange={setIsFollowUpModalOpen} 
            inquiryId={selectedLead.id} 
            onSuccess={() => loadLeadDetails(selectedLead.id, false)} 
          />
        </>
      )}
    </div>
  );
}
