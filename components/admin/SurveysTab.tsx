'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

const EMPTY_SURVEY = { title: '', taskType: 'property_inspection', surveyorId: '', propertyId: '', priority: 'medium', status: 'assigned', dueDate: '', notes: '', compensation: '' };
const STATUSES = ['assigned', 'in_progress', 'completed', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

export function SurveysTab() {
  const [surveys, setSurveys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState(EMPTY_SURVEY);
  const [editId, setEditId] = useState<string | null>(null);

  const [surveyors, setSurveyors] = useState<any[]>([]);
  const [surveyorSearch, setSurveyorSearch] = useState('');
  const [showSurveyorDropdown, setShowSurveyorDropdown] = useState(false);

  const [properties, setProperties] = useState<any[]>([]);
  const [propertySearch, setPropertySearch] = useState('');
  const [showPropertyDropdown, setShowPropertyDropdown] = useState(false);

  const loadProperties = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/admin/properties?pageSize=100');
      if (res.ok) {
        const json = await res.json();
        setProperties(json.data || []);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => { loadProperties(); }, [loadProperties]);

  const loadSurveyors = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/admin/users?role=surveyor&pageSize=100');
      if (res.ok) {
        const json = await res.json();
        setSurveyors(json.data || []);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => { loadSurveyors(); }, [loadSurveyors]);

  const loadSurveys = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/surveys?search=${search}&status=${statusFilter}`);
      if (res.ok) {
        const json = await res.json();
        setSurveys(json.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { loadSurveys(); }, [loadSurveys]);

  const filteredSurveyors = surveyors.filter((s) => {
    if (!surveyorSearch) return true;
    const q = surveyorSearch.toLowerCase();
    const selectedText = `${s.firstName || ''} ${s.lastName || ''} (${s.email})`.trim().toLowerCase();
    if (q === selectedText) return true;
    const fullName = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase();
    return (
      s.id.toLowerCase().includes(q) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      fullName.includes(q)
    );
  });

  const filteredProperties = properties.filter((p) => {
    if (!propertySearch) return true;
    const q = propertySearch.toLowerCase();
    const selectedText = `${p.title || ''} (${p.location || ''})`.trim().toLowerCase();
    if (q === selectedText) return true;
    return (
      p.id.toLowerCase().includes(q) ||
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.location && p.location.toLowerCase().includes(q))
    );
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.surveyorId) {
      return toast.error("Surveyor ID is required");
    }

    const isEdit = showEdit && editId;
    const method = isEdit ? 'PUT' : 'POST';
    const payload = isEdit ? { id: editId, ...form } : form;
    
    try {
      const res = await apiFetch('/api/v1/admin/surveys', { method, body: JSON.stringify(payload) });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(isEdit ? 'Survey updated!' : 'Survey created!');
        setShowAdd(false);
        setShowEdit(false);
        setForm(EMPTY_SURVEY);
        setEditId(null);
        loadSurveys();
      } else {
        toast.error(json.message || 'Failed to save survey');
      }
    } catch (err) {
      toast.error('Network error – could not save survey');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this survey?')) return;
    try {
      const res = await apiFetch(`/api/v1/admin/surveys`, { method: 'DELETE', body: JSON.stringify({ id }) });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Survey deleted!');
        loadSurveys();
      } else {
        toast.error(json.message || 'Failed to delete survey');
      }
    } catch (err) {
      toast.error('Network error – could not delete survey');
    }
  };

  const openEdit = (s: any) => {
    setForm({ 
      title: s.title, 
      taskType: s.taskType, 
      surveyorId: s.surveyorId, 
      propertyId: s.propertyId || '', 
      priority: s.priority, 
      status: s.status, 
      dueDate: s.dueDate ? s.dueDate.split('T')[0] : '', 
      notes: s.notes || '', 
      compensation: s.compensation ? String(s.compensation) : '' 
    });
    if (s.surveyor) {
      setSurveyorSearch(`${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''} (${s.surveyor.email})`.trim());
    } else {
      setSurveyorSearch(s.surveyorId);
    }
    if (s.property) {
      setPropertySearch(`${s.property.title || ''} (${s.property.location || ''})`.trim());
    } else {
      setPropertySearch(s.propertyId || '');
    }
    setEditId(s.id);
    setShowEdit(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search surveys..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={loadSurveys}><RefreshCw className="h-4 w-4" /></Button>
        <Button size="sm" className="gap-1" onClick={() => { setForm(EMPTY_SURVEY); setSurveyorSearch(''); setPropertySearch(''); setShowAdd(true); }}>
          <Plus className="h-4 w-4" /> Add Survey
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : surveys.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No surveys found</div>
            ) : surveys.map((s) => (
              <div key={s.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold">{s.title}</span>
                    <span className="text-xs text-muted-foreground capitalize">{s.taskType.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-end gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(s)}><Edit className="h-4 w-4 text-blue-600" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm bg-secondary/20 p-2 rounded-md">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Surveyor</p>
                    <p className="font-medium text-xs truncate">{s.surveyor ? `${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''}`.trim() || s.surveyor.email : 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Due Date</p>
                    <p className="font-medium text-xs">{s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '—'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {s.property ? (
                    <div className="max-w-[150px]">
                      <p className="text-xs font-medium truncate">{s.property.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{s.property.location}</p>
                    </div>
                  ) : <span className="text-muted-foreground text-xs">No property linked</span>}
                  
                  <Badge variant={s.status === 'completed' ? 'default' : s.status === 'cancelled' ? 'destructive' : 'secondary'} className="capitalize text-[10px]">
                    {s.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">Task / Title</TableHead>
                <TableHead className="min-w-[150px]">Surveyor</TableHead>
                <TableHead className="min-w-[200px]">Property</TableHead>
                <TableHead className="min-w-[120px]">Status</TableHead>
                <TableHead className="min-w-[120px]">Due Date</TableHead>
                <TableHead className="text-right min-w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading...</TableCell></TableRow>
              ) : surveys.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No surveys found</TableCell></TableRow>
              ) : surveys.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.title}<br/><span className="text-xs text-muted-foreground capitalize">{s.taskType.replace('_', ' ')}</span></TableCell>
                  <TableCell>
                    <p className="text-sm">{s.surveyor ? `${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''}`.trim() || s.surveyor.email : 'Unknown'}</p>
                  </TableCell>
                  <TableCell>
                    {s.property ? (
                      <div className="max-w-[150px]">
                        <p className="text-sm truncate">{s.property.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{s.property.location}</p>
                      </div>
                    ) : <span className="text-muted-foreground text-xs">No property linked</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant={s.status === 'completed' ? 'default' : s.status === 'cancelled' ? 'destructive' : 'secondary'} className="capitalize">
                      {s.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '—'}</TableCell>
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
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{showEdit ? 'Edit Survey Task' : 'Add Survey Task'}</DialogTitle>
            <div id="survey-dialog-description" className="sr-only">Add or edit a survey task details</div>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 py-4" aria-describedby="survey-dialog-description">
            <div className="flex flex-col gap-2">
              <Label>Task Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 relative">
                <Label>Surveyor *</Label>
                <div className="relative">
                  <Input 
                    value={surveyorSearch} 
                    onChange={(e) => {
                      const val = e.target.value;
                      setSurveyorSearch(val);
                      setForm({ ...form, surveyorId: val });
                      setShowSurveyorDropdown(true);
                    }}
                    onFocus={() => setShowSurveyorDropdown(true)}
                    onBlur={() => setTimeout(() => setShowSurveyorDropdown(false), 200)}
                    required 
                    placeholder="Search name, email, or ID..." 
                  />
                  {showSurveyorDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-popover text-popover-foreground rounded-md border border-border shadow-lg max-h-60 overflow-y-auto">
                      {filteredSurveyors.length === 0 ? (
                        <div className="p-2 text-xs text-muted-foreground text-center">No surveyors found</div>
                      ) : (
                        filteredSurveyors.map((s) => (
                          <div
                            key={s.id}
                            className="p-2 text-sm hover:bg-secondary/50 cursor-pointer transition-colors text-left"
                            onClick={() => {
                              setForm({ ...form, surveyorId: s.id });
                              setSurveyorSearch(`${s.firstName || ''} ${s.lastName || ''} (${s.email})`.trim());
                              setShowSurveyorDropdown(false);
                            }}
                          >
                            <p className="font-medium">{s.firstName || ''} {s.lastName || ''}</p>
                            <p className="text-xs text-muted-foreground">{s.email}</p>
                            <p className="text-[10px] text-muted-foreground/70 font-mono">ID: {s.id}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 relative">
                <Label>Property ID (Optional)</Label>
                <div className="relative">
                  <Input 
                    value={propertySearch} 
                    onChange={(e) => {
                      const val = e.target.value;
                      setPropertySearch(val);
                      setForm({ ...form, propertyId: val });
                      setShowPropertyDropdown(true);
                    }}
                    onFocus={() => setShowPropertyDropdown(true)}
                    onBlur={() => setTimeout(() => setShowPropertyDropdown(false), 200)}
                    placeholder="Search property ID, title..." 
                  />
                  {showPropertyDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-popover text-popover-foreground rounded-md border border-border shadow-lg max-h-60 overflow-y-auto">
                      {filteredProperties.length === 0 ? (
                        <div className="p-2 text-xs text-muted-foreground text-center">No properties found</div>
                      ) : (
                        filteredProperties.map((p) => (
                          <div
                            key={p.id}
                            className="p-2 text-sm hover:bg-secondary/50 cursor-pointer transition-colors text-left"
                            onClick={() => {
                              setForm({ ...form, propertyId: p.id });
                              setPropertySearch(`${p.title || ''} (${p.location || ''})`.trim());
                              setShowPropertyDropdown(false);
                            }}
                          >
                            <p className="font-medium">{p.title || 'Untitled Property'}</p>
                            <p className="text-xs text-muted-foreground">{p.location || 'Unknown Location'}</p>
                            <p className="text-[10px] text-muted-foreground/70 font-mono">ID: {p.id}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Due Date</Label>
                <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Compensation (INR)</Label>
                <Input type="number" value={form.compensation} onChange={(e) => setForm({ ...form, compensation: e.target.value })} placeholder="e.g. 5000" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Add instructions for the surveyor..." />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowAdd(false); setShowEdit(false); }}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
