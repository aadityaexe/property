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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search user email or title..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={loadDocuments}><RefreshCw className="h-4 w-4" /></Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : documents.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No documents found</div>
            ) : documents.map((doc) => (
              <div key={doc.id} className="p-4 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-sm text-blue-600 hover:underline flex items-center gap-1">
                      {doc.title} <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="text-[10px] text-muted-foreground capitalize">{doc.documentType.replace('_', ' ')}</span>
                  </div>
                  <Badge variant={doc.status === 'verified' ? 'default' : doc.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize text-[10px]">
                    {doc.status}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm bg-secondary/20 p-2 rounded-md">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Owner</p>
                    <p className="font-medium text-xs truncate">{doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{doc.user?.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Date Uploaded</p>
                    <p className="font-medium text-xs">{new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {doc.property && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Property</p>
                    <p className="text-xs font-medium truncate">{doc.property.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{doc.property.location}</p>
                  </div>
                )}
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <Select value={doc.status} onValueChange={(v) => handleUpdateStatus(doc.id, v)}>
                    <SelectTrigger className="w-[120px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(doc.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">Document Info</TableHead>
                <TableHead className="min-w-[150px]">Owner</TableHead>
                <TableHead className="min-w-[200px]">Property</TableHead>
                <TableHead className="min-w-[120px]">Status</TableHead>
                <TableHead className="min-w-[120px]">Date Uploaded</TableHead>
                <TableHead className="text-right min-w-[150px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading...</TableCell></TableRow>
              ) : documents.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No documents found</TableCell></TableRow>
              ) : documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline flex items-center gap-1">
                      {doc.title} <ExternalLink className="h-3 w-3" />
                    </a>
                    <p className="text-xs text-muted-foreground capitalize">{doc.documentType.replace('_', ' ')}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{doc.user?.email}</p>
                  </TableCell>
                  <TableCell>
                    {doc.property ? (
                      <div className="max-w-[150px]">
                        <p className="text-sm truncate">{doc.property.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{doc.property.location}</p>
                      </div>
                    ) : <span className="text-muted-foreground text-xs">—</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant={doc.status === 'verified' ? 'default' : doc.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize">
                      {doc.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{new Date(doc.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Select value={doc.status} onValueChange={(v) => handleUpdateStatus(doc.id, v)}>
                      <SelectTrigger className="w-[110px] h-8 text-xs inline-flex mr-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(doc.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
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
