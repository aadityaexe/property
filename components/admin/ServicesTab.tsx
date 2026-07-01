'use client';

import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Plus, Trash2, Edit, RefreshCw, X, MoreHorizontal, Settings, Info, Link as LinkIcon, FileText } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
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

const EMPTY_SERVICE = { slug: '', title: '', description: '', icon: '', href: '', color: '' };

export function ServicesTab() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [editId, setEditId] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const loadServices = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/services?search=${debouncedSearch}`);
      if (res.ok) {
        const json = await res.json();
        setServices(json.data || []);
        if (selectedItem) {
          const updated = (json.data || []).find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [debouncedSearch, selectedItem]);

  useEffect(() => { loadServices(false); }, [loadServices]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = showEdit && editId;
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `/api/v1/admin/services/${editId}` : '/api/v1/admin/services';
    try {
      const res = await apiFetch(url, { method, body: JSON.stringify(form) });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(isEdit ? 'Service updated!' : 'Service created!');
        setShowAdd(false);
        setShowEdit(false);
        setForm(EMPTY_SERVICE);
        setEditId(null);
        loadServices(false);
      } else {
        toast.error(json.message || 'Failed to save service');
      }
    } catch (err) {
      toast.error('Network error – could not save service');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await apiFetch(`/api/v1/admin/services/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Service deleted!');
        if (selectedItem?.id === id) setSelectedItem(null);
        loadServices(false);
      } else {
        toast.error(json.message || 'Failed to delete service');
      }
    } catch (err) {
      toast.error('Network error – could not delete service');
    }
  };

  const openEdit = (s: any) => {
    setForm({ slug: s.slug, title: s.title, description: s.description, icon: s.icon, href: s.href, color: s.color });
    setEditId(s.id);
    setShowEdit(true);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === services.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(services.map((i: any) => i.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Services Directory</h1>
          <p className="text-sm text-gray-500 mt-1">Manage the services offered on your platform.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadServices()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={() => { setForm(EMPTY_SERVICE); setShowAdd(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Service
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
                placeholder="Search services..."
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Slug</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={5} />
                ) : services.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center text-gray-500">No services found.</TableCell></TableRow>
                ) : services.map((s) => {
                  const isSelected = selectedIds.has(s.id)
                  const isPanelOpenForThis = selectedItem?.id === s.id

                  return (
                    <TableRow 
                      key={s.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(s)}
                    >
                      
                      <TableCell className="py-4 font-bold text-sm text-gray-900">{s.title}</TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 font-mono text-[10px]">{s.slug}</Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs text-gray-500 line-clamp-1 max-w-[250px]">{s.description}</span>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedItem(s)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setSelectedItem(s); openEdit(s); }}>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {loading ? (
              <CardSkeleton />
            ) : services.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No services found.</div>
            ) : services.map((s) => {
              const isSelected = selectedIds.has(s.id);
              const isPanelOpenForThis = selectedItem?.id === s.id;
              
              return (
                <div 
                  key={s.id} 
                  onClick={() => setSelectedItem(s)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{s.title}</span>
                        <Badge variant="outline" className="self-start mt-1 bg-blue-50 text-blue-700 font-mono text-[10px]">{s.slug}</Badge>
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
                          <DropdownMenuItem onClick={() => setSelectedItem(s)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setSelectedItem(s); openEdit(s); }}>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="text-xs text-gray-500 line-clamp-3">
                      {s.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {services.length} service(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Service Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Service Details</h3>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(selectedItem)} className="p-1 rounded-md text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors" title="Edit Service">
                    <Edit className="h-5 w-5" />
                  </button>
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Info Block */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <span className="self-start text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wide font-mono">
                    {selectedItem.slug}
                  </span>
                  <h2 className="text-xl font-bold text-gray-900 leading-snug break-words">
                    {selectedItem.title}
                  </h2>
                </div>

                {/* Additional Info */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Settings className="h-3.5 w-3.5" />
                      Configuration
                    </h4>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-3">
                      <div>
                        <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Icon</p>
                        <p className="font-mono text-sm font-medium text-gray-900 mt-0.5">{selectedItem.icon || 'None'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Link (href)</p>
                        <div className="flex items-center gap-2 mt-0.5 text-blue-600">
                          <LinkIcon className="h-3.5 w-3.5" />
                          <span className="text-sm font-medium">{selectedItem.href || 'None'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      Description
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                      {selectedItem.description}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" className="w-full h-9 border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center gap-2" onClick={() => openEdit(selectedItem)}>
                      <Edit className="h-4 w-4" /> Edit Service
                    </Button>
                    <Button variant="outline" className="w-full h-9 border-red-200 text-red-700 hover:bg-red-50 flex items-center gap-2" onClick={() => handleDelete(selectedItem.id)}>
                      <Trash2 className="h-4 w-4" /> Delete Service
                    </Button>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      <Dialog open={showAdd || showEdit} onOpenChange={(o) => { if (!o) { setShowAdd(false); setShowEdit(false); } }}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{showEdit ? 'Edit Service' : 'Add Service'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Slug *</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Description *</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Icon Name</Label>
                <Input placeholder="e.g. ShieldCheck" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Link (href) *</Label>
                <Input placeholder="e.g. /services/land-verification" value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-[#005c42] hover:bg-[#004733] text-white">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
