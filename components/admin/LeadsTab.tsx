'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, RefreshCw, Eye, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { LeadAssignmentModal } from './LeadAssignmentModal';
import { AdminLeadDetailModal } from './AdminLeadDetailModal';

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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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
      qualified: 'bg-green-100 text-green-700',
      resolved: 'bg-emerald-100 text-emerald-700',
      closed: 'bg-gray-100 text-gray-700',
    };
    return m[s] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-4">
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <Card>
            <CardHeader className="py-2"><CardTitle className="text-xs text-muted-foreground">Total Leads</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{stats.totalLeads}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="py-2"><CardTitle className="text-xs text-muted-foreground">New Leads</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{stats.newLeads}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="py-2"><CardTitle className="text-xs text-muted-foreground">Qualified</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{stats.qualifiedLeads}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="py-2"><CardTitle className="text-xs text-muted-foreground">Connected</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{stats.connectedLeads}</p></CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            className="pl-9 w-full"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger className="w-[130px] sm:w-[160px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" className="shrink-0" onClick={loadLeads} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        {/* Mobile View - Cards */}
        <div className="md:hidden flex flex-col divide-y">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground">Loading...</div>
          ) : leads.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">No leads found</div>
          ) : leads.map((lead) => {
            const userName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
            const assignedAgent = lead.leadAssignments?.[0]?.agent;
            return (
              <div key={lead.id} className="p-4 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Customer Details</p>
                    <p className="font-medium text-foreground">{userName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{lead.user?.phone ? `Phone: ${lead.user.phone}` : 'No phone'}</p>
                  </div>
                  <Badge className={`text-xs capitalize ${statusCls(lead.leadStatus || lead.status)}`}>
                    {lead.leadStatus || lead.status}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Property</p>
                    <p className="font-medium truncate">{lead.property?.title || '—'}</p>
                    <p className="text-xs text-muted-foreground truncate">{lead.property?.location || ''}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Assigned To</p>
                    {assignedAgent ? (
                      <span className="text-sm font-medium">{assignedAgent.firstName} {assignedAgent.lastName}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Unassigned</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Badge variant="outline" className={
                      lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                      lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                    }>
                      {lead.priority || 'normal'}
                    </Badge>
                    {lead.isConnected && <Badge className="bg-emerald-100 text-emerald-800">Connected</Badge>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setSelectedLeadId(lead.id); setIsModalOpen(true); }}>
                      <UserPlus className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => { setDetailLeadId(lead.id); setIsDetailModalOpen(true); }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[150px]">Customer</TableHead>
                <TableHead className="min-w-[200px]">Property</TableHead>
                <TableHead className="min-w-[150px]">Assigned To</TableHead>
                <TableHead className="min-w-[120px]">Lead Status</TableHead>
                <TableHead className="min-w-[100px]">Priority</TableHead>
                <TableHead className="min-w-[100px]">Connected?</TableHead>
                <TableHead className="text-right min-w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : leads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No leads found</TableCell>
                </TableRow>
              ) : leads.map((lead) => {
                const userName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
                const assignedAgent = lead.leadAssignments?.[0]?.agent;
                return (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <p className="font-medium text-foreground">{userName}</p>
                      <p className="text-xs text-muted-foreground">{lead.user?.phone || 'No phone'}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium max-w-[200px] truncate">{lead.property?.title || '—'}</p>
                      <p className="text-xs text-muted-foreground truncate">{lead.property?.location || ''}</p>
                    </TableCell>
                    <TableCell>
                      {assignedAgent ? (
                        <span className="text-sm">{assignedAgent.firstName} {assignedAgent.lastName}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs capitalize ${statusCls(lead.leadStatus || lead.status)}`}>
                        {lead.leadStatus || lead.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                        lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                      }>
                        {lead.priority || 'normal'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {lead.isConnected ? <Badge className="bg-emerald-100 text-emerald-800">Yes</Badge> : <Badge variant="outline">No</Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => { setSelectedLeadId(lead.id); setIsModalOpen(true); }}>
                          <UserPlus className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => { setDetailLeadId(lead.id); setIsDetailModalOpen(true); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
            <Button variant="outline" size="sm" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </div>
      )}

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
