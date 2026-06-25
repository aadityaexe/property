'use client';
import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2, RefreshCw, ExternalLink } from 'lucide-react';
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

const STATUSES = ['pending', 'verified', 'rejected'];
const TYPES = ['id_proof', 'address_proof', 'property_deed', 'tax_receipt', 'survey_report', 'other'];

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
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/documents?search=${search}&status=${statusFilter}&type=${typeFilter}`);
      if (res.ok) {
        const json = await res.json();
        setDocuments(json.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter]);

  useEffect(() => { loadDocuments(); }, [loadDocuments]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await apiFetch(`/api/v1/admin/documents`, {
        method: 'PUT',
        body: JSON.stringify({ id, status: newStatus })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Document marked as ${newStatus}`);
        loadDocuments();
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
        loadDocuments();
      } else {
        toast.error(json.message || 'Failed to delete document');
      }
    } catch (err) {
      toast.error('Network error – could not delete document');
    }
  };

  return (
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">

      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search user email or title..."
            className="pl-9 w-full h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl focus-visible:ring-[#005c42]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl shrink-0" onClick={loadDocuments} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">

        {/* Mobile View */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400">Loading documents...</div>
          ) : documents.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No documents found</div>
          ) : documents.map((doc) => (
            <div key={doc.id} className="p-4 space-y-3 hover:bg-gray-50/50 transition-colors">
              <div className="flex justify-between items-start gap-2">
                <div className="flex flex-col min-w-0">
                  <a href={doc.url} target="_blank" rel="noopener noreferrer" className="font-bold text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5 truncate">
                    {doc.title} <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <span className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide mt-0.5">{doc.type.replace('_', ' ')}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(doc.status)}`}>
                  {doc.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-500 font-medium mb-0.5">Owner</p>
                  <p className="font-bold text-xs text-gray-900 truncate">{doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}</p>
                  <p className="text-[10px] text-gray-500 truncate">{doc.user?.email}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-500 font-medium mb-0.5">Date Uploaded</p>
                  <p className="font-bold text-xs text-gray-900 truncate">{new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {doc.property && (
                <div className="mt-1">
                  <p className="text-[10px] text-gray-500 font-medium mb-0.5">Property Linked</p>
                  <p className="text-xs font-bold text-gray-800 truncate">{doc.property.title}</p>
                  <p className="text-[10px] text-gray-500 truncate">{doc.property.location}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <Select value={doc.status} onValueChange={(v) => handleUpdateStatus(doc.id, v)}>
                  <SelectTrigger className="w-[120px] h-8 text-xs bg-white border-gray-200 shadow-sm rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" onClick={() => handleDelete(doc.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b-gray-100 border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Document Info</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Owner</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Property</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Date Uploaded</TableHead>
                <TableHead className="text-right font-semibold text-gray-500 py-3 px-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <SkeletonRows cols={6} rows={6} />
              ) : documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-gray-400">No documents found</TableCell>
                </TableRow>
              ) : documents.map((doc) => (
                <TableRow key={doc.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                  <TableCell className="py-3 px-4">
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="font-bold text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5 truncate max-w-[250px]">
                      {doc.title} <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    <p className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide mt-1">{doc.type.replace('_', ' ')}</p>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <p className="font-medium text-gray-900 truncate max-w-[150px]">{doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}</p>
                    <p className="text-xs text-gray-500 truncate max-w-[150px]">{doc.user?.email}</p>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    {doc.property ? (
                      <div className="max-w-[200px]">
                        <p className="font-medium text-gray-900 truncate">{doc.property.title}</p>
                        <p className="text-xs text-gray-500 truncate">{doc.property.location}</p>
                      </div>
                    ) : <span className="text-gray-400 text-xs italic">—</span>}
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(doc.status)}`}>
                      {doc.status}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-semibold text-gray-800">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Select value={doc.status} onValueChange={(v) => handleUpdateStatus(doc.id, v)}>
                        <SelectTrigger className="w-[110px] h-8 text-xs inline-flex bg-white border-gray-200 shadow-sm rounded-lg mr-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" onClick={() => handleDelete(doc.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
