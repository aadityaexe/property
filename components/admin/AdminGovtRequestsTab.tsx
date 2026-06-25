import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { FileCheck, Search, User, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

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

function statusCls(status: string): string {
  const m: Record<string, string> = {
    pending: 'bg-slate-100 text-slate-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-[#e6f6ee] text-[#00a85a]',
    rejected: 'bg-red-100 text-red-700',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

export function AdminGovtRequestsTab() {
  const [requests, setRequests] = useState<any[]>([]);
  const [govtUsers, setGovtUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [reqsRes, usersRes] = await Promise.all([
        fetch('/api/v1/admin/govt-requests', { headers }),
        fetch('/api/v1/admin/users?role=government', { headers })
      ]);
      
      if (reqsRes.ok) {
        const json = await reqsRes.json();
        setRequests(json.data || []);
      }
      
      if (usersRes.ok) {
        const json = await usersRes.json();
        setGovtUsers(Array.isArray(json.data) ? json.data : json.data?.users || []);
      }
    } catch (err) {
      toast.error('Failed to load govt requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleAssign = async (requestId: string, userId: string | null) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/admin/govt-requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ id: requestId, assignedToId: userId })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(userId ? 'Assigned successfully' : 'Unassigned successfully');
        loadData();
      } else {
        toast.error(json.message || 'Failed to update assignment');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleUpdateStatus = async (requestId: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/admin/govt-requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ id: requestId, status })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Status updated');
        loadData();
      } else {
        toast.error(json.message || 'Failed to update status');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const filtered = requests.filter(r => 
    r.serviceType.toLowerCase().includes(search.toLowerCase()) ||
    (r.user?.email && r.user.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search by service type or user email..." 
            className="pl-9 w-full h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl focus-visible:ring-[#005c42]" 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl shrink-0" onClick={loadData} disabled={loading} title="Refresh">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
        
        {/* Mobile View - Cards */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400">Loading requests...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No govt requests found.</div>
          ) : (
            filtered.map((req) => (
              <div key={req.id} className="p-4 space-y-3 hover:bg-gray-50/50 transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm text-gray-900 truncate">{req.serviceType}</span>
                    <span className="text-xs font-semibold text-[#005c42] mt-0.5 truncate max-w-[200px]">Property: {req.property?.title || 'None'}</span>
                  </div>
                  <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wide ${statusCls(req.status)}`}>
                    {req.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                  <User className="h-3.5 w-3.5" /> {req.user?.firstName} ({req.user?.email})
                </div>
                <div className="flex flex-col gap-2 mt-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase font-semibold text-gray-500 tracking-wider">Assign Official</span>
                    <Select 
                      value={req.assignedToId || 'unassigned'} 
                      onValueChange={(v) => handleAssign(req.id, v === 'unassigned' ? null : v)}
                    >
                      <SelectTrigger className="w-full h-8 text-xs bg-white border-gray-200 shadow-sm rounded-lg">
                        <SelectValue placeholder="Assign official..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned" className="italic text-muted-foreground">Unassigned</SelectItem>
                        {govtUsers.map(u => (
                          <SelectItem key={u.id} value={u.id}>{u.firstName} {u.lastName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-between items-center mt-2 border-t border-gray-200 pt-2">
                    <span className="text-[10px] font-bold text-gray-800">{new Date(req.createdAt).toLocaleDateString()}</span>
                    <Select value={req.status} onValueChange={(v) => handleUpdateStatus(req.id, v)}>
                      <SelectTrigger className="w-[130px] h-8 text-xs bg-white border-gray-200 shadow-sm rounded-lg">
                        <SelectValue placeholder="Change status..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
          <TableHeader className="bg-gray-50/50">
            <TableRow className="border-b-gray-100 border-none">
              <TableHead className="font-semibold text-gray-500 py-3 px-4">Service / Client</TableHead>
              <TableHead className="font-semibold text-gray-500 py-3 px-4">Property</TableHead>
              <TableHead className="font-semibold text-gray-500 py-3 px-4">Requested On</TableHead>
              <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
              <TableHead className="font-semibold text-gray-500 py-3 px-4">Assign To</TableHead>
              <TableHead className="text-right font-semibold text-gray-500 py-3 px-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <SkeletonRows cols={6} rows={6} />
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="py-12 text-center text-gray-400">No govt requests found.</TableCell></TableRow>
            ) : filtered.map((req) => (
              <TableRow key={req.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                <TableCell className="py-3 px-4">
                  <div className="font-bold text-sm text-gray-900">{req.serviceType}</div>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500 font-medium">
                    <User className="h-3.5 w-3.5" /> {req.user?.firstName} ({req.user?.email})
                  </div>
                </TableCell>
                <TableCell className="py-3 px-4">
                  <span className="font-medium text-gray-800 max-w-[200px] truncate block">{req.property?.title || 'None'}</span>
                </TableCell>
                <TableCell className="py-3 px-4 font-semibold text-gray-800">
                  {new Date(req.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="py-3 px-4">
                  <Badge variant="outline" className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(req.status)}`}>
                    {req.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="py-3 px-4">
                  <Select 
                    value={req.assignedToId || 'unassigned'} 
                    onValueChange={(v) => handleAssign(req.id, v === 'unassigned' ? null : v)}
                  >
                    <SelectTrigger className="w-[180px] h-8 text-xs bg-white border-gray-200 shadow-sm rounded-lg">
                      <SelectValue placeholder="Assign official..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned" className="italic text-muted-foreground">Unassigned</SelectItem>
                      {govtUsers.map(u => (
                        <SelectItem key={u.id} value={u.id}>{u.firstName} {u.lastName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="py-3 px-4 text-right">
                  <Select value={req.status} onValueChange={(v) => handleUpdateStatus(req.id, v)}>
                    <SelectTrigger className="w-[130px] h-8 text-xs inline-flex bg-white border-gray-200 shadow-sm rounded-lg">
                      <SelectValue placeholder="Change status..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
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
