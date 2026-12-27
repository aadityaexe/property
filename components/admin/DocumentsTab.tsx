'use client';
import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Search, Trash2, RefreshCw, ExternalLink, MoreHorizontal, FileText,
  User, Building, Calendar, X, FileCheck, FileX, Clock, Eye,
  AlertTriangle, CheckCircle, ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

// ── Cookie-only auth fetch (no localStorage JWT) ────────────────────────────
async function apiFetch(url: string, options: RequestInit = {}) {
  return fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    },
  });
}

const STATUSES = ['pending', 'verified', 'rejected'];
const TYPES = ['aadhaar', 'pan', 'registry_deed', 'khatian', 'mutation_cert', 'lpc', 'tax_receipt', 'encumbrance_cert', 'id_proof', 'address_proof', 'property_deed', 'tax_receipt', 'survey_report', 'other'];

function statusCls(status: string): string {
  const m: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    verified: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

function StatusDot({ status }: { status: string }) {
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">Pending</span>
      </span>
    );
  }
  return (
    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(status)}`}>
      {status}
    </span>
  );
}

// ── Rejection Reason Modal ──────────────────────────────────────────────────
function RejectModal({
  open,
  onClose,
  onConfirm,
  docTitle,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  docTitle: string;
}) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      toast.error('Please provide a rejection reason (at least 5 characters).');
      return;
    }
    setSubmitting(true);
    await onConfirm(reason.trim());
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <FileX className="w-5 h-5" /> Reject Document
          </DialogTitle>
          <DialogDescription>
            Provide a clear rejection reason for: <strong className="text-foreground">"{docTitle}"</strong>
            <br />
            <span className="text-xs">This reason will be sent to the user as a notification and shown on their verification page.</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="rejection-reason">Rejection Reason <span className="text-rose-500">*</span></Label>
            <Textarea
              id="rejection-reason"
              placeholder="e.g. Document is blurry / illegible. Please upload a clearer scan of the original document."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="resize-none"
              required
              minLength={5}
            />
            <p className="text-xs text-muted-foreground">{reason.length}/500 characters · Minimum 5 characters required</p>
          </div>

          {/* Quick reason suggestions */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Quick reasons:</p>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Document is blurry or illegible.",
                "Incorrect document type submitted.",
                "Document appears to be expired.",
                "Information does not match our records.",
                "Signature or stamp is missing.",
              ].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setReason(r)}
                  className="text-[10px] px-2 py-1 rounded-full bg-secondary hover:bg-secondary/80 border border-border text-muted-foreground hover:text-foreground transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              type="submit"
              disabled={submitting || reason.trim().length < 5}
              className="bg-rose-600 hover:bg-rose-700 text-white gap-2"
            >
              <FileX className="w-4 h-4" />
              {submitting ? 'Rejecting...' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DocumentsTab() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{ total: number; pending: number; verified: number; rejected: number } | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  // Reject modal state
  const [rejectModalDoc, setRejectModalDoc] = useState<any | null>(null);

  const loadDocuments = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/documents?search=${debouncedSearch}&status=${statusFilter}&type=${typeFilter}`);
      if (res.ok) {
        const json = await res.json();
        setDocuments(json.data || []);
        if (json.stats) setStats(json.stats);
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
    return (
      doc.title.toLowerCase().includes(s) ||
      (doc.user && `${doc.user.firstName} ${doc.user.lastName}`.toLowerCase().includes(s)) ||
      doc.user?.email?.toLowerCase().includes(s)
    );
  });

  const handleUpdateStatus = async (id: string, newStatus: string, rejectionReason?: string) => {
    try {
      const res = await apiFetch(`/api/v1/admin/documents`, {
        method: 'PUT',
        body: JSON.stringify({ id, status: newStatus, ...(rejectionReason ? { rejectionReason } : {}) }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Document marked as ${newStatus}`);
        loadDocuments(false);
        setRejectModalDoc(null);
      } else {
        toast.error(json.message || 'Failed to update document');
      }
    } catch {
      toast.error('Network error – could not update document');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this document?')) return;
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
    } catch {
      toast.error('Network error – could not delete document');
    }
  };

  const isImage = (url: string) => url && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(url);
  const isPdf = (url: string) => url && /\.pdf(\?|$)/i.test(url);

  return (
    <div className="flex h-full w-full max-w-full flex-col min-w-0 gap-6 p-1 pb-10">

      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Document Verification Center</h1>
          <p className="text-sm text-gray-500 mt-1">Review, verify, and manage user and property documents</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {[...new Set(TYPES)].map(t => (
                <SelectItem key={t} value={t} className="capitalize">{t.replace(/_/g, ' ')}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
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

      {/* ─── Stats Bar ─── */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Documents', value: stats.total, icon: FileText, bg: 'bg-gray-50 border-gray-200', color: 'text-gray-700' },
            { label: 'Pending Review', value: stats.pending, icon: Clock, bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' },
            { label: 'Verified', value: stats.verified, icon: CheckCircle, bg: 'bg-emerald-50 border-emerald-200', color: 'text-emerald-700' },
            { label: 'Rejected', value: stats.rejected, icon: X, bg: 'bg-rose-50 border-rose-200', color: 'text-rose-700' },
          ].map(({ label, value, icon: Icon, bg, color }) => (
            <div key={label} className={`flex items-center gap-3 p-4 rounded-xl border ${bg}`}>
              <Icon className={`w-5 h-5 shrink-0 ${color}`} />
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">

        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedItem ? 'lg:mr-[420px]' : ''}`}>

          {/* Search Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by title, owner name, or email..."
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
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Submitted</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={5} />
                ) : filteredDocuments.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center text-gray-500">No documents found.</TableCell></TableRow>
                ) : filteredDocuments.map((doc) => {
                  const isPanelOpenForThis = selectedItem?.id === doc.id;
                  return (
                    <TableRow
                      key={doc.id}
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isPanelOpenForThis ? 'bg-blue-50/50' : ''}`}
                      onClick={() => setSelectedItem(isPanelOpenForThis ? null : doc)}
                    >
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            {doc.title}
                          </span>
                          <span className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide mt-1">
                            {doc.type.replace(/_/g, ' ')}
                          </span>
                          {doc.status === 'rejected' && doc.rejectionReason && (
                            <span className="text-[10px] text-rose-600 mt-0.5 flex items-center gap-1">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              <span className="truncate max-w-[200px]">{doc.rejectionReason}</span>
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-sm text-gray-900 truncate">
                            {doc.user ? `${doc.user.firstName || ''} ${doc.user.lastName || ''}`.trim() || doc.user.email : 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500 truncate mt-0.5">{doc.user?.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <StatusDot status={doc.status} />
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          {doc.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] gap-1 px-2"
                                onClick={() => handleUpdateStatus(doc.id, 'verified')}
                              >
                                <FileCheck className="h-3 w-3" /> Verify
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 border-rose-200 text-rose-700 hover:bg-rose-50 text-[10px] gap-1 px-2"
                                onClick={() => setRejectModalDoc(doc)}
                              >
                                <FileX className="h-3 w-3" /> Reject
                              </Button>
                            </>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => window.open(`/api/v1/documents/${doc.id}/download?redirect=1`, '_blank')}>View Document <ExternalLink className="ml-2 h-3.5 w-3.5" /></DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setSelectedItem(isPanelOpenForThis ? null : doc)}>Document Details</DropdownMenuItem>
                              {doc.status !== 'verified' && <DropdownMenuItem onClick={() => handleUpdateStatus(doc.id, 'verified')}>Mark Verified</DropdownMenuItem>}
                              {doc.status !== 'rejected' && <DropdownMenuItem className="text-rose-600" onClick={() => setRejectModalDoc(doc)}>Reject with Reason</DropdownMenuItem>}
                              {doc.status !== 'pending' && <DropdownMenuItem onClick={() => handleUpdateStatus(doc.id, 'pending')}>Revert to Pending</DropdownMenuItem>}
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(doc.id)}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete Document
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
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
              const isPanelOpenForThis = selectedItem?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => setSelectedItem(isPanelOpenForThis ? null : doc)}
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-sm text-gray-900 leading-tight flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-gray-400 shrink-0" />
                        <span className="truncate max-w-[200px]">{doc.title}</span>
                      </span>
                      <span className="text-[10px] font-bold text-[#005c42] uppercase tracking-wide mt-1">{doc.type.replace(/_/g, ' ')}</span>
                      {doc.status === 'rejected' && doc.rejectionReason && (
                        <span className="text-[10px] text-rose-600 mt-0.5 flex items-center gap-1">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          <span className="line-clamp-1">{doc.rejectionReason}</span>
                        </span>
                      )}
                    </div>
                    <StatusDot status={doc.status} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-gray-500">{doc.user?.email}</span>
                    {doc.status === 'pending' && (
                      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <Button size="sm" className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] gap-1 px-2" onClick={() => handleUpdateStatus(doc.id, 'verified')}>
                          <FileCheck className="h-3 w-3" /> Verify
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 border-rose-200 text-rose-700 hover:bg-rose-50 text-[10px] gap-1 px-2" onClick={() => setRejectModalDoc(doc)}>
                          <FileX className="h-3 w-3" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">Showing {filteredDocuments.length} document(s)</span>
          </div>
        </div>

        {/* ─── Right Sidebar: Document Details ─── */}
        <div
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[420px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_20px_-3px_rgba(0,0,0,0.08)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Sidebar Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Document Details</h3>
                <div className="flex items-center gap-1">
                  <a href={selectedItem.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors" title="Open in new tab">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button onClick={() => setSelectedItem(null)} className="p-1.5 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Status + Title */}
                <div className="space-y-2 pb-4 border-b border-gray-100">
                  <StatusDot status={selectedItem.status} />
                  <h2 className="text-lg font-bold text-gray-900 leading-snug break-words">{selectedItem.title}</h2>
                  <span className="inline-block text-[10px] font-bold text-[#005c42] uppercase tracking-wide bg-[#e6f6ee] px-2 py-0.5 rounded">
                    {selectedItem.type.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Rejection reason — prominent display */}
                {selectedItem.status === 'rejected' && selectedItem.rejectionReason && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-rose-700">
                      <AlertTriangle className="w-4 h-4" />
                      <p className="text-sm font-bold">Rejection Reason</p>
                    </div>
                    <p className="text-sm text-rose-800 leading-relaxed">{selectedItem.rejectionReason}</p>
                  </div>
                )}

                {/* Verification audit info */}
                {selectedItem.status === 'verified' && selectedItem.verifiedAt && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-1">
                    <div className="flex items-center gap-2 text-emerald-700">
                      <ShieldCheck className="w-4 h-4" />
                      <p className="text-sm font-bold">Verification Record</p>
                    </div>
                    <p className="text-xs text-emerald-600">
                      Verified on {new Date(selectedItem.verifiedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {selectedItem.verifiedBy && (
                      <p className="text-xs text-emerald-600">
                        By: <span className="font-semibold">{selectedItem.verifiedBy.firstName} {selectedItem.verifiedBy.lastName}</span>
                        {' '}({selectedItem.verifiedBy.email})
                      </p>
                    )}
                  </div>
                )}

                {/* Owner Info */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <User className="h-3.5 w-3.5" /> Document Owner
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="font-bold text-sm text-gray-900">
                      {selectedItem.user ? `${selectedItem.user.firstName || ''} ${selectedItem.user.lastName || ''}`.trim() || selectedItem.user.email : 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{selectedItem.user?.email}</p>
                    {selectedItem.user?.role && (
                      <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wide bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                        {selectedItem.user.role}
                      </span>
                    )}
                  </div>
                </div>

                {/* Property Context */}
                {selectedItem.property && (
                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Building className="h-3.5 w-3.5" /> Related Property
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="font-semibold text-sm text-gray-900 mb-1">{selectedItem.property.title}</p>
                      <p className="text-xs text-gray-500 line-clamp-2">{selectedItem.property.location}</p>
                    </div>
                  </div>
                )}

                {/* Document Preview */}
                {selectedItem.url && (isImage(selectedItem.url) || isPdf(selectedItem.url)) && (
                  <div className="pt-4 border-t border-gray-100 space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> Document Preview
                    </h4>
                    {isImage(selectedItem.url) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={selectedItem.url} alt={selectedItem.title} className="w-full rounded-lg border border-gray-100 object-cover max-h-52" />
                    ) : (
                      <iframe src={selectedItem.url} title={selectedItem.title} className="w-full h-52 rounded-lg border border-gray-100 bg-gray-50" />
                    )}
                  </div>
                )}

                {/* Verification Actions */}
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Verification Actions</h4>
                  <div className="flex flex-col gap-2">
                    {selectedItem.status !== 'verified' && (
                      <Button
                        className="w-full h-9 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
                        onClick={() => handleUpdateStatus(selectedItem.id, 'verified')}
                      >
                        <FileCheck className="h-4 w-4" /> Mark as Verified
                      </Button>
                    )}
                    {selectedItem.status !== 'rejected' && (
                      <Button
                        variant="outline"
                        className="w-full h-9 border-rose-200 text-rose-700 hover:bg-rose-50 flex items-center gap-2"
                        onClick={() => setRejectModalDoc(selectedItem)}
                      >
                        <FileX className="h-4 w-4" /> Reject with Reason
                      </Button>
                    )}
                    {selectedItem.status !== 'pending' && (
                      <Button
                        variant="outline"
                        className="w-full h-9 border-amber-200 text-amber-700 hover:bg-amber-50 flex items-center gap-2"
                        onClick={() => handleUpdateStatus(selectedItem.id, 'pending')}
                      >
                        <Clock className="h-4 w-4" /> Revert to Pending
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      className="w-full h-9 text-red-600 hover:bg-red-50 flex items-center gap-2"
                      onClick={() => handleDelete(selectedItem.id)}
                    >
                      <Trash2 className="h-4 w-4" /> Delete Document
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ─── Rejection Reason Modal ─── */}
      <RejectModal
        open={!!rejectModalDoc}
        onClose={() => setRejectModalDoc(null)}
        onConfirm={(reason) => handleUpdateStatus(rejectModalDoc.id, 'rejected', reason)}
        docTitle={rejectModalDoc?.title || ''}
      />
    </div>
  );
}
