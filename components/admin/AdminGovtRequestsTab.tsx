import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { FileCheck, Search, User } from 'lucide-react';
import { toast } from 'sonner';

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
    r.user?.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search requests..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" onClick={loadData} disabled={loading}>Refresh</Button>
      </div>

      <Card className="border-0 shadow-sm">
        {/* Mobile View - Cards */}
        <div className="md:hidden flex flex-col divide-y">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">No govt requests found.</div>
          ) : (
            filtered.map((req) => (
              <div key={req.id} className="p-4 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm">{req.serviceType}</span>
                    <span className="text-xs text-muted-foreground mt-0.5 max-w-[200px] truncate">Property: {req.property?.title || 'None'}</span>
                  </div>
                  <Badge variant="outline" className={`text-[10px] ${
                    req.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                    req.status === 'in_progress' ? 'bg-blue-50 text-blue-700' :
                    req.status === 'rejected' ? 'bg-red-50 text-red-700' :
                    'bg-slate-50 text-slate-700'
                  }`}>
                    {req.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <User className="h-3 w-3" /> {req.user?.firstName} ({req.user?.email})
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">Assign Official</span>
                    <Select 
                      value={req.assignedToId || 'unassigned'} 
                      onValueChange={(v) => handleAssign(req.id, v === 'unassigned' ? null : v)}
                    >
                      <SelectTrigger className="w-full h-8 text-xs">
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
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-muted-foreground">{new Date(req.createdAt).toLocaleDateString()}</span>
                    <Select value={req.status} onValueChange={(v) => handleUpdateStatus(req.id, v)}>
                      <SelectTrigger className="w-[130px] h-8 text-xs inline-flex">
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
          <Table>
          <TableHeader className="bg-secondary/30">
            <TableRow>
              <TableHead>Service / Client</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Requested On</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assign To</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">Loading...</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">No govt requests found.</TableCell></TableRow>
            ) : filtered.map((req) => (
              <TableRow key={req.id}>
                <TableCell>
                  <div className="font-semibold text-sm">{req.serviceType}</div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <User className="h-3 w-3" /> {req.user?.firstName} ({req.user?.email})
                  </div>
                </TableCell>
                <TableCell className="text-sm max-w-[150px] truncate">
                  {req.property?.title || 'None'}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(req.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={
                    req.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                    req.status === 'in_progress' ? 'bg-blue-50 text-blue-700' :
                    req.status === 'rejected' ? 'bg-red-50 text-red-700' :
                    'bg-slate-50 text-slate-700'
                  }>
                    {req.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Select 
                    value={req.assignedToId || 'unassigned'} 
                    onValueChange={(v) => handleAssign(req.id, v === 'unassigned' ? null : v)}
                  >
                    <SelectTrigger className="w-[180px] h-8 text-xs">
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
                <TableCell className="text-right">
                  <Select value={req.status} onValueChange={(v) => handleUpdateStatus(req.id, v)}>
                    <SelectTrigger className="w-[130px] h-8 text-xs inline-flex">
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
