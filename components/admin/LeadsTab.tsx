'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, RefreshCw, Eye, UserPlus, Users, Briefcase, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { LeadAssignmentModal } from './LeadAssignmentModal';
import { AdminLeadDetailModal } from './AdminLeadDetailModal';

function SkeletonRows({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: cols }).map((__, j) => (
            <TableCell key={j}>
              <div className="h-4 rounded bg-gray-200 animate-pulse" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

export function LeadsTab() {
  const [leads, setLeads] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState<any>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | undefined>(undefined);
  
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailLeadId, setDetailLeadId] = useState<string | undefined>(undefined);

  const PAGE_SIZE = 15;

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
      if (status !== 'all') p.set('leadStatus', status);
      if (search) p.set('search', search);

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
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const statusCls = (s: string) => {
    const m: Record<string, string> = {
      new: 'bg-blue-100 text-blue-700',
      contacted: 'bg-yellow-100 text-yellow-700',
      qualified: 'bg-[#e6f6ee] text-[#00a85a]',
      resolved: 'bg-emerald-100 text-emerald-700',
      closed: 'bg-gray-100 text-gray-700',
    };
    return m[s] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <Card className="border border-gray-100 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Leads</p>
                <p className="text-xl font-bold text-gray-900">{stats.totalLeads}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-gray-100 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">New Leads</p>
                <p className="text-xl font-bold text-gray-900">{stats.newLeads}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-gray-100 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-[#e6f6ee] flex items-center justify-center shrink-0">
                <CheckCircle className="h-5 w-5 text-[#00a85a]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Qualified</p>
                <p className="text-xl font-bold text-gray-900">{stats.qualifiedLeads}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-gray-100 shadow-sm rounded-2xl bg-white">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                <Briefcase className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Connected</p>
                <p className="text-xl font-bold text-gray-900">{stats.connectedLeads}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search leads by name, email..."
            className="pl-9 h-10 border-gray-200 bg-gray-50/50 shadow-sm rounded-xl focus-visible:ring-[#005c42]"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger className="w-[140px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl" onClick={loadLeads} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
        {/* Mobile View - Cards */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400">Loading leads...</div>
          ) : leads.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No leads found</div>
          ) : leads.map((lead) => {
            const userName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
            const assignedAgent = lead.leadAssignments?.[0]?.agent;
            return (
              <div key={lead.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50/50 transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Customer</span>
                    <span className="font-bold text-sm text-gray-900 truncate">{userName}</span>
                    <span className="text-xs text-gray-500 mt-0.5">{lead.user?.phone || 'No phone'}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${statusCls(lead.leadStatus || lead.status)}`}>
                    {lead.leadStatus || lead.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 bg-gray-50 p-2.5 rounded-xl">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Property</span>
                    <span className="font-semibold text-xs text-gray-900 truncate">{lead.property?.title || '—'}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Agent</span>
                    {assignedAgent ? (
                      <span className="font-semibold text-xs text-gray-900 truncate">{assignedAgent.firstName} {assignedAgent.lastName}</span>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Unassigned</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-gray-50">
                  <div className="flex gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                      lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {lead.priority || 'normal'}
                    </span>
                    {lead.isConnected && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">Connected</span>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-7 w-7 p-0 rounded-lg border-gray-200" onClick={() => { setSelectedLeadId(lead.id); setIsModalOpen(true); }}>
                      <UserPlus className="h-3.5 w-3.5 text-gray-600" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-7 w-7 p-0 rounded-lg border-gray-200" onClick={() => { setDetailLeadId(lead.id); setIsDetailModalOpen(true); }}>
                      <Eye className="h-3.5 w-3.5 text-gray-600" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b-gray-100 border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Customer</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Property</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Assigned To</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Priority</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Connected</TableHead>
                <TableHead className="text-right font-semibold text-gray-500 py-3 px-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <SkeletonRows cols={7} />
              ) : leads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-gray-400">No leads found</TableCell>
                </TableRow>
              ) : leads.map((lead) => {
                const userName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
                const assignedAgent = lead.leadAssignments?.[0]?.agent;
                return (
                  <TableRow key={lead.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                    <TableCell className="py-3 px-4">
                      <p className="font-bold text-sm text-gray-900">{userName}</p>
                      <p className="text-xs text-gray-500">{lead.user?.phone || 'No phone'}</p>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <p className="font-semibold text-gray-800 max-w-[200px] truncate">{lead.property?.title || '—'}</p>
                      <p className="text-xs text-gray-500 truncate">{lead.property?.location || ''}</p>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      {assignedAgent ? (
                        <span className="font-medium text-gray-800">{assignedAgent.firstName} {assignedAgent.lastName}</span>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${statusCls(lead.leadStatus || lead.status)}`}>
                        {lead.leadStatus || lead.status}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                        lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                        lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {lead.priority || 'normal'}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      {lead.isConnected ? <span className="px-2 py-1 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">Yes</span> : <span className="px-2 py-1 rounded text-[10px] font-bold uppercase border border-gray-200 text-gray-500">No</span>}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 rounded-lg border-gray-200" onClick={() => { setSelectedLeadId(lead.id); setIsModalOpen(true); }} title="Assign Agent">
                          <UserPlus className="h-4 w-4 text-gray-600" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 rounded-lg border-gray-200" onClick={() => { setDetailLeadId(lead.id); setIsDetailModalOpen(true); }} title="View Details">
                          <Eye className="h-4 w-4 text-gray-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {total > PAGE_SIZE && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 p-4 gap-4 bg-gray-50/30">
            <p className="text-xs text-gray-500 font-medium">
              Showing <span className="font-bold text-gray-900">{(page - 1) * PAGE_SIZE + 1}</span> to <span className="font-bold text-gray-900">{Math.min(page * PAGE_SIZE, total)}</span> of <span className="font-bold text-gray-900">{total}</span>
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white">
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white">
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <LeadAssignmentModal 
        open={isModalOpen} 
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) setSelectedLeadId(undefined);
        }} 
        defaultInquiryId={selectedLeadId}
        onSuccess={loadLeads} 
      />

      <AdminLeadDetailModal
        open={isDetailModalOpen}
        onOpenChange={(open) => {
          setIsDetailModalOpen(open);
          if (!open) setDetailLeadId(undefined);
        }}
        leadId={detailLeadId}
      />
    </div>
  );
}
