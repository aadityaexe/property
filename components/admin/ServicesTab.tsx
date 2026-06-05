'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Plus, Trash2, Edit, RefreshCw } from 'lucide-react';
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

const EMPTY_SERVICE = { slug: '', title: '', description: '', icon: '', href: '', color: '' };

export function ServicesTab() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [editId, setEditId] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/services?search=${search}`);
      if (res.ok) {
        const json = await res.json();
        setServices(json.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { loadServices(); }, [loadServices]);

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
        loadServices();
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
        loadServices();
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search services..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" size="icon" onClick={loadServices}><RefreshCw className="h-4 w-4" /></Button>
        <Button size="sm" className="gap-1" onClick={() => { setForm(EMPTY_SERVICE); setShowAdd(true); }}>
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : services.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No services found</div>
            ) : services.map((s) => (
              <div key={s.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold">{s.title}</span>
                    <Badge variant="outline" className="w-fit mt-1">{s.slug}</Badge>
                  </div>
                  <div className="flex justify-end gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(s)}><Edit className="h-4 w-4 text-blue-600" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[150px]">Title</TableHead>
                <TableHead className="min-w-[150px]">Slug</TableHead>
                <TableHead className="min-w-[200px]">Description</TableHead>
                <TableHead className="text-right min-w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">Loading...</TableCell></TableRow>
              ) : services.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No services found</TableCell></TableRow>
              ) : services.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.title}</TableCell>
                  <TableCell><Badge variant="outline">{s.slug}</Badge></TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">{s.description}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><Edit className="h-4 w-4 text-blue-600" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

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
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
