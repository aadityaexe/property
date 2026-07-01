import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { FileCheck, Search, User, RefreshCw, MoreHorizontal, Building, Calendar, MapPin, Briefcase, FileText, CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

function statusCls(status: string): string {
  const m: Record<string, string> = {
    pending: 'bg-[#fef4e6] text-[#f29900]',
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
  const debouncedSearch = useDebounce(search, 500);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const loadData = async (showLoading = true) => {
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
        if (selectedItem) {
          const updated = (json.data || []).find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
      
      if (usersRes.ok) {
        const json = await usersRes.json();
        setGovtUsers(Array.isArray(json.data) ? json.data : json.data?.users || []);
      }
    } catch (err) {
      toast.error('Failed to load govt requests');
    } finally {
      if (showLoading) setLoading(false);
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
    (r.user?.email && r.user.email.toLowerCase().includes(search.toLowerCase())) ||
    (r.property?.title && r.property.title.toLowerCase().includes(search.toLowerCase()))
  );

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map((i) => i.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Govt Approvals</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track property-related government service requests</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadData()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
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
                placeholder="Search by service type, user email or property..." 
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Service / Client</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={6} />
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No govt requests found.</TableCell></TableRow>
                ) : filtered.map((req) => {
                  const isSelected = selectedIds.has(req.id);
                  const isPanelOpenForThis = selectedItem?.id === req.id;

                  return (
                    <TableRow 
                      key={req.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(req)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{req.serviceType}</span>
                          <span className="text-xs text-gray-500 truncate mt-0.5 flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {req.user?.firstName} ({req.user?.email})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="font-medium text-sm text-gray-800 max-w-[200px] truncate block">{req.property?.title || 'None'}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(req.status)}`}>
                          {req.status.replace('_', ' ')}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span>{new Date(req.createdAt).toLocaleDateString()}</span>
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
                            <DropdownMenuItem onClick={() => setSelectedItem(req)}>View Details</DropdownMenuItem>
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
            ) : filtered.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No govt requests found.</div>
            ) : filtered.map((req) => {
              const isSelected = selectedIds.has(req.id);
              const isPanelOpenForThis = selectedItem?.id === req.id;
              
              return (
                <div 
                  key={req.id} 
                  onClick={() => setSelectedItem(req)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{req.serviceType}</span>
                        <span className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                          <User className="h-3 w-3 shrink-0" />
                          <span className="truncate">{req.user?.firstName} ({req.user?.email})</span>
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
                          <DropdownMenuItem onClick={() => setSelectedItem(req)}>View Details</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      <span className="font-medium truncate">{req.property?.title || 'None'}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(req.status)}`}>{req.status.replace('_', ' ')}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filtered.length} request(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Request Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Request Details</h3>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* File Title and Status */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <span className={`self-start px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(selectedItem.status)}`}>
                    {selectedItem.status.replace('_', ' ')}
                  </span>
                  <h2 className="text-xl font-bold text-gray-900 leading-snug break-words">
                    {selectedItem.serviceType}
                  </h2>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span>{new Date(selectedItem.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Assignment Status */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5" />
                    Assignment
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-3">
                    <Select 
                      value={selectedItem.assignedToId || 'unassigned'} 
                      onValueChange={(v) => handleAssign(selectedItem.id, v === 'unassigned' ? null : v)}
                    >
                      <SelectTrigger className="w-full bg-white border-gray-200">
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
                </div>

                {/* Status Update */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Progress Status
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-3">
                    <Select value={selectedItem.status} onValueChange={(v) => handleUpdateStatus(selectedItem.id, v)}>
                      <SelectTrigger className="w-full bg-white border-gray-200">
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

                {/* Agent Remark */}
                {selectedItem.agentRemark && (
                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      Agent Remark
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="text-sm text-gray-900">{selectedItem.agentRemark}</p>
                    </div>
                  </div>
                )}

                {/* Client Info */}
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    Requested By
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="font-bold text-sm text-gray-900">
                      {selectedItem.user ? `${selectedItem.user.firstName || ''} ${selectedItem.user.lastName || ''}`.trim() || selectedItem.user.email : 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{selectedItem.user?.email}</p>
                    {selectedItem.user?.phone && (
                      <p className="text-xs text-gray-500 mt-0.5">{selectedItem.user?.phone}</p>
                    )}
                  </div>
                </div>

                {/* Property Context */}
                {selectedItem.property && (
                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Building className="h-3.5 w-3.5" />
                      Related Property
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="font-semibold text-sm text-gray-900 mb-1">{selectedItem.property.title}</p>
                      <p className="text-xs text-gray-500 line-clamp-2">{selectedItem.property.location}</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
