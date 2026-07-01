'use client';
import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, Trash2, RefreshCw, ExternalLink, MoreHorizontal, FileText, User, Building, Calendar, X, FileCheck, FileX, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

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

const STATUSES = ['pending', 'verified', 'rejected'];
const TYPES = ['id_proof', 'address_proof', 'property_deed', 'tax_receipt', 'survey_report', 'other'];

function statusCls(status: string): string {
  const m: Record<string, string> = {
    pending: 'bg-[#fef4e6] text-[#f29900]',
    verified: 'bg-[#e6f6ee] text-[#00a85a]',
    rejected: 'bg-red-100 text-red-700',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

export function DocumentsTab() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const loadDocuments = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/documents?search=${debouncedSearch}&status=${statusFilter}&type=${typeFilter}`);
      if (res.ok) {
        const json = await res.json();
        setDocuments(json.data || []);
        if (selectedItem) {
          const updated = (json.data || []).find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [debouncedSearch, statusFilter, typeFilter, selectedItem]);

  useEffect(() => { loadDocuments(false); }, [loadDocuments]);

  const filteredDocuments = documents.filter(doc => {
    const s = search.toLowerCase();
    return doc.title.toLowerCase().includes(s) || (doc.user && `${doc.user.firstName} ${doc.user.lastName}`.toLowerCase().includes(s)) || doc.user?.email?.toLowerCase().includes(s);
  });

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await apiFetch(`/api/v1/admin/documents`, {
        method: 'PUT',
        body: JSON.stringify({ id, status: newStatus })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Document marked as ${newStatus}`);
        loadDocuments(false);
      } else {
        toast.error(json.message || 'Failed to update document');
      }
    } catch (err) {
      toast.error('Network error – could not update document');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      const res = await apiFetch(`/api/v1/admin/documents`, { method: 'DELETE', body: JSON.stringify({ id }) });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Document deleted!');
        if (selectedItem?.id === id) setSelectedItem(null);
        loadDocuments(false);
      } else {
        toast.error(json.message || 'Failed to delete document');
      }
    } catch (err) {
      toast.error('Network error – could not delete document');
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredDocuments.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredDocuments.map((i) => i.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Document Center</h1>
          <p className="text-sm text-gray-500 mt-1">Review, verify, and manage user and property documents</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadDocuments(false)} disabled={loading}>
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
                placeholder="Search documents by title or owner..."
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Document</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Owner</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={6} />
                ) : filteredDocuments.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No documents found.</TableCell></TableRow>
                ) : filteredDocuments.map((doc) => {
                  const isSelected = selectedIds.has(doc.id);
                  const isPanelOpenForThis = selectedItem?.id === doc.id;

                  return (
                    <TableRow 
                      key={doc.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(doc)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            {doc.title}
                          </span>
                          <span className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide mt-1">{doc.type.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-sm text-gray-900 truncate">
                            {doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500 truncate mt-0.5">
                            {doc.user?.email}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(doc.status)}`}>
                          {doc.status}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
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
                            <DropdownMenuItem onClick={() => window.open(doc.url, '_blank')}>View Document <ExternalLink className="ml-2 h-3.5 w-3.5" /></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSelectedItem(doc)}>Document Details</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(doc.id)}>Delete Document</DropdownMenuItem>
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
            ) : filteredDocuments.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No documents found.</div>
            ) : filteredDocuments.map((doc) => {
              const isSelected = selectedIds.has(doc.id);
              const isPanelOpenForThis = selectedItem?.id === doc.id;
              
              return (
                <div 
                  key={doc.id} 
                  onClick={() => setSelectedItem(doc)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="truncate max-w-[180px]">{doc.title}</span>
                        </span>
                        <span className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide mt-1">{doc.type.replace('_', ' ')}</span>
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
                          <DropdownMenuItem onClick={() => window.open(doc.url, '_blank')}>View Document <ExternalLink className="ml-2 h-3.5 w-3.5" /></DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSelectedItem(doc)}>Document Details</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(doc.id)}>Delete Document</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs text-gray-500 uppercase font-semibold mb-0.5">Owner</span>
                      <span className="font-semibold text-sm text-gray-900 truncate">
                        {doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(doc.status)}`}>{doc.status}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filteredDocuments.length} document(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Document Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Document Details</h3>
                <div className="flex items-center gap-1">
                  <a href={selectedItem.url} target="_blank" rel="noopener noreferrer" className="p-1 rounded-md text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors" title="Open in new tab">
                    <ExternalLink className="h-5 w-5" />
                  </a>
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* File Title and Status */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <span className={`self-start px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(selectedItem.status)}`}>
                    {selectedItem.status}
                  </span>
                  <h2 className="text-lg font-bold text-gray-900 leading-snug break-words">
                    {selectedItem.title}
                  </h2>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                    <span className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide bg-[#e6f6ee] px-2 py-0.5 rounded">
                      {selectedItem.type.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span>{new Date(selectedItem.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Owner Info */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    Document Owner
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

                {/* Verification Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Verification</h4>
                  
                  <div className="flex flex-col gap-2">
                    {selectedItem.status !== 'verified' && (
                      <Button className="w-full h-9 bg-[#00a85a] hover:bg-[#008f4c] text-white flex items-center gap-2" onClick={() => handleUpdateStatus(selectedItem.id, 'verified')}>
                        <FileCheck className="h-4 w-4" /> Mark as Verified
                      </Button>
                    )}
                    {selectedItem.status !== 'rejected' && (
                      <Button variant="outline" className="w-full h-9 border-red-200 text-red-700 hover:bg-red-50 flex items-center gap-2" onClick={() => handleUpdateStatus(selectedItem.id, 'rejected')}>
                        <FileX className="h-4 w-4" /> Reject Document
                      </Button>
                    )}
                    {selectedItem.status !== 'pending' && (
                      <Button variant="outline" className="w-full h-9 border-yellow-200 text-yellow-700 hover:bg-yellow-50 flex items-center gap-2" onClick={() => handleUpdateStatus(selectedItem.id, 'pending')}>
                        <Clock className="h-4 w-4" /> Revert to Pending
                      </Button>
                    )}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
