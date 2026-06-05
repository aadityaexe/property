'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

function getToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('token') || '';
}

async function apiFetch(url: string, options: RequestInit = {}) {
  const token = getToken();
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    },
  });
}

const STATUSES = ['pending', 'processing', 'completed', 'rejected'];

export function GovtServiceRequestsTab() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/govt-service-requests?search=${search}&status=${statusFilter}`);
      if (res.ok) {
        const json = await res.json();
        setRequests(json.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await apiFetch(`/api/v1/admin/govt-service-requests`, { 
        method: 'PUT', 
        body: JSON.stringify({ id, status: newStatus }) 
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Request marked as ${newStatus}`);
        loadRequests();
      } else {
        toast.error(json.message || 'Failed to update request');
      }
    } catch (err) {
      toast.error('Network error – could not update request');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this request?')) return;
    try {
      const res = await apiFetch(`/api/v1/admin/govt-service-requests`, { method: 'DELETE', body: JSON.stringify({ id }) });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Request deleted!');
        loadRequests();
      } else {
        toast.error(json.message || 'Failed to delete request');
      }
    } catch (err) {
      toast.error('Network error – could not delete request');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search user email or service..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={loadRequests}><RefreshCw className="h-4 w-4" /></Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : requests.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No requests found</div>
            ) : requests.map((req) => (
              <div key={req.id} className="p-4 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold">{req.service?.name || 'Unknown'}</span>
                    <span className="text-xs text-muted-foreground">{new Date(req.createdAt).toLocaleDateString()}</span>
                  </div>
                  <Badge variant={req.status === 'completed' ? 'default' : req.status === 'rejected' ? 'destructive' : req.status === 'processing' ? 'secondary' : 'outline'} className="capitalize text-[10px]">
                    {req.status}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm bg-secondary/20 p-2 rounded-md">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">User Details</p>
                    <p className="font-medium text-xs truncate">{req.user ? `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.email : 'Unknown'}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{req.user?.email}</p>
                    {req.user?.phone && <p className="text-[10px] text-muted-foreground">{req.user.phone}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Fee</p>
                    <p className="font-bold text-xs">₹{req.service?.fee || 0}</p>
                  </div>
                </div>

                {req.property && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Property</p>
                    <p className="text-xs font-medium truncate">{req.property.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{req.property.location}</p>
                  </div>
                )}
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <Select value={req.status} onValueChange={(v) => handleUpdateStatus(req.id, v)}>
                    <SelectTrigger className="w-[120px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(req.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">Requested Service</TableHead>
                <TableHead className="min-w-[150px]">User Details</TableHead>
                <TableHead className="min-w-[200px]">Property (Optional)</TableHead>
                <TableHead className="min-w-[100px]">Fee</TableHead>
                <TableHead className="min-w-[120px]">Status</TableHead>
                <TableHead className="min-w-[100px]">Date</TableHead>
                <TableHead className="text-right min-w-[150px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">Loading...</TableCell></TableRow>
              ) : requests.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No requests found</TableCell></TableRow>
              ) : requests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="font-medium text-foreground">{req.service?.name || 'Unknown'}</TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{req.user ? `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.email : 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{req.user?.email}</p>
                    {req.user?.phone && <p className="text-[10px] text-muted-foreground">{req.user.phone}</p>}
                  </TableCell>
                  <TableCell>
                    {req.property ? (
                      <div className="max-w-[150px]">
                        <p className="text-sm truncate">{req.property.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{req.property.location}</p>
                      </div>
                    ) : <span className="text-muted-foreground text-xs">—</span>}
                  </TableCell>
                  <TableCell className="font-semibold text-sm">₹{req.service?.fee || 0}</TableCell>
                  <TableCell>
                    <Badge variant={req.status === 'completed' ? 'default' : req.status === 'rejected' ? 'destructive' : req.status === 'processing' ? 'secondary' : 'outline'} className="capitalize">
                      {req.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Select value={req.status} onValueChange={(v) => handleUpdateStatus(req.id, v)}>
                      <SelectTrigger className="w-[110px] h-8 text-xs inline-flex mr-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(req.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
