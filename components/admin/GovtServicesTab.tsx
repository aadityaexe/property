'use client';

import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, Plus, Trash2, Edit, RefreshCw, MoreHorizontal, FileText, IndianRupee, Clock, X, Info } from 'lucide-react';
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

const EMPTY_GOVT_SERVICE = { slug: '', name: '', description: '', fee: '', estimatedDays: '', category: '' };

export function GovtServicesTab() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState(EMPTY_GOVT_SERVICE);
  const [editId, setEditId] = useState<string | null>(null);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const loadServices = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/govt-services?search=${debouncedSearch}`);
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
    const url = isEdit ? `/api/v1/admin/govt-services/${editId}` : '/api/v1/admin/govt-services';
    try {
      const res = await apiFetch(url, { method, body: JSON.stringify(form) });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(isEdit ? 'Govt service updated!' : 'Govt service created!');
        setShowAdd(false);
        setShowEdit(false);
        setForm(EMPTY_GOVT_SERVICE);
        setEditId(null);
        loadServices(false);
      } else {
        toast.error(json.message || 'Failed to save govt service');
      }
    } catch (err) {
      toast.error('Network error – could not save govt service');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await apiFetch(`/api/v1/admin/govt-services/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Govt service deleted!');
        if (selectedItem?.id === id) setSelectedItem(null);
        loadServices(false);
      } else {
        toast.error(json.message || 'Failed to delete govt service');
      }
    } catch (err) {
      toast.error('Network error – could not delete govt service');
    }
  };

  const openEdit = (s: any) => {
    setForm({ slug: s.slug, name: s.name, description: s.description, fee: String(s.fee), estimatedDays: String(s.estimatedDays), category: s.category });
    setEditId(s.id);
    setShowEdit(true);
  };

  const filteredServices = services.filter(s => {
    const term = search.toLowerCase();
    return s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term);
  });

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredServices.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredServices.map((i) => i.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Govt Services Catalog</h1>
          <p className="text-sm text-gray-500 mt-1">Manage the available government services offered to users.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadServices(false)} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={() => { setForm(EMPTY_GOVT_SERVICE); setShowAdd(true); }}>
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
                placeholder="Search services by name or category..."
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Service Details</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Fee</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Est. Days</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={6} />
                ) : filteredServices.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No services found.</TableCell></TableRow>
                ) : filteredServices.map((s) => {
                  const isSelected = selectedIds.has(s.id);
                  const isPanelOpenForThis = selectedItem?.id === s.id;

                  return (
                    <TableRow 
                      key={s.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(s)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{s.name}</span>
                          <span className="text-[10px] text-gray-500 uppercase tracking-wide mt-1">{s.slug}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-[10px] font-bold text-[#005c42] bg-[#e6f6ee] px-2 py-0.5 rounded uppercase tracking-wide">
                          {s.category}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1 font-semibold text-sm text-gray-900">
                          <IndianRupee className="h-3.5 w-3.5 text-gray-500" />
                          {s.fee}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          <span>{s.estimatedDays}</span>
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
                            <DropdownMenuItem onClick={() => setSelectedItem(s)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setSelectedItem(s); openEdit(s); }}>Edit Service</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>Delete Service</DropdownMenuItem>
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
            ) : filteredServices.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No services found.</div>
            ) : filteredServices.map((s) => {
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
                        <span className="font-bold text-sm text-gray-900 leading-tight">{s.name}</span>
                        <span className="text-[10px] text-gray-500 uppercase tracking-wide mt-1">{s.slug}</span>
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
                          <DropdownMenuItem onClick={() => { setSelectedItem(s); openEdit(s); }}>Edit Service</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>Delete Service</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-[10px] font-bold text-[#005c42] bg-[#e6f6ee] px-2 py-0.5 rounded uppercase tracking-wide">
                        {s.category}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex items-center gap-1 font-semibold text-sm text-gray-900">
                      <IndianRupee className="h-3.5 w-3.5 text-gray-500" />
                      {s.fee}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      <span>{s.estimatedDays}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filteredServices.length} service(s)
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
                
                {/* Title & Badge */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <span className="self-start text-[10px] font-bold text-[#005c42] bg-[#e6f6ee] px-2 py-0.5 rounded uppercase tracking-wide">
                    {selectedItem.category}
                  </span>
                  <h2 className="text-xl font-bold text-gray-900 leading-snug break-words">
                    {selectedItem.name}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Slug: <span className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded text-gray-700">{selectedItem.slug}</span>
                  </p>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      <IndianRupee className="h-3.5 w-3.5" /> Service Fee
                    </div>
                    <div className="text-lg font-bold text-gray-900">₹{selectedItem.fee}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      <Clock className="h-3.5 w-3.5" /> Turnaround
                    </div>
                    <div className="text-lg font-bold text-gray-900">{selectedItem.estimatedDays} Days</div>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <Info className="h-3.5 w-3.5" />
                    Description
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {selectedItem.description || <span className="italic text-gray-400">No description provided.</span>}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" className="w-full h-9 border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center gap-2" onClick={() => openEdit(selectedItem)}>
                      <Edit className="h-4 w-4" /> Edit Service Details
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
          <DialogHeader><DialogTitle>{showEdit ? 'Edit Govt Service' : 'Add Govt Service'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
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
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Fee (INR) *</Label>
                <Input type="number" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Est. Days *</Label>
                <Input type="number" value={form.estimatedDays} onChange={(e) => setForm({ ...form, estimatedDays: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Category *</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
