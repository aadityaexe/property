'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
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
    assigned: 'bg-purple-100 text-purple-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-[#e6f6ee] text-[#00a85a]',
    cancelled: 'bg-red-100 text-red-700',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

function priorityCls(priority: string): string {
  const m: Record<string, string> = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-[#fef4e6] text-[#f29900]',
    urgent: 'bg-red-100 text-red-700',
  };
  return m[priority] ?? 'bg-gray-100 text-gray-700';
}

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
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search surveys..." 
            className="pl-9 w-full h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl focus-visible:ring-[#005c42]" 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl shrink-0" onClick={loadSurveys} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button className="h-10 bg-[#005c42] hover:bg-[#004733] text-white shadow-md font-medium rounded-xl px-5" onClick={() => { setForm(EMPTY_SURVEY); setSurveyorSearch(''); setPropertySearch(''); setShowAdd(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Survey
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
        
        {/* Mobile View */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400">Loading surveys...</div>
          ) : surveys.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No surveys found</div>
          ) : surveys.map((s) => (
            <div key={s.id} className="p-4 space-y-3 hover:bg-gray-50/50 transition-colors">
              <div className="flex justify-between items-start gap-2">
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-sm text-gray-900 truncate">{s.title}</span>
                  <span className="text-xs font-semibold text-[#005c42] uppercase tracking-wide mt-0.5">{s.taskType.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-end gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-600" onClick={() => openEdit(s)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <div>
                  <p className="text-[10px] text-gray-500 font-medium mb-0.5">Surveyor</p>
                  <p className="font-bold text-xs text-gray-900 truncate">{s.surveyor ? `${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''}`.trim() || s.surveyor.email : 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-medium mb-0.5">Due Date</p>
                  <p className="font-bold text-xs text-gray-900">{s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '—'}</p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-1">
                {s.property ? (
                  <div className="max-w-[180px]">
                    <p className="text-xs font-bold text-gray-800 truncate">{s.property.title}</p>
                    <p className="text-[10px] text-gray-500 truncate">{s.property.location}</p>
                  </div>
                ) : <span className="text-gray-400 text-xs italic">No property linked</span>}
                
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(s.status)}`}>
                  {s.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b-gray-100 border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Task / Title</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Surveyor</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Property</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Priority</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Due Date</TableHead>
                <TableHead className="text-right font-semibold text-gray-500 py-3 px-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <SkeletonRows cols={7} rows={6} />
              ) : surveys.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-gray-400">No surveys found</TableCell>
                </TableRow>
              ) : surveys.map((s) => (
                <TableRow key={s.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                  <TableCell className="py-3 px-4">
                    <p className="font-bold text-sm text-gray-900 truncate max-w-[200px]">{s.title}</p>
                    <p className="text-xs font-semibold text-[#005c42] uppercase tracking-wide mt-0.5">{s.taskType.replace('_', ' ')}</p>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <p className="font-medium text-gray-800">{s.surveyor ? `${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''}`.trim() || s.surveyor.email : 'Unknown'}</p>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    {s.property ? (
                      <div className="max-w-[200px]">
                        <p className="text-sm font-medium text-gray-900 truncate">{s.property.title}</p>
                        <p className="text-xs text-gray-500 truncate">{s.property.location}</p>
                      </div>
                    ) : <span className="text-gray-400 text-xs italic">No property linked</span>}
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${priorityCls(s.priority)}`}>
                      {s.priority}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(s.status)}`}>
                      {s.status.replace('_', ' ')}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-medium text-gray-700">{s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '—'}</TableCell>
                  <TableCell className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" onClick={() => openEdit(s)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" onClick={() => handleDelete(s.id)}>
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

      <Dialog open={showAdd || showEdit} onOpenChange={(o) => { if (!o) { setShowAdd(false); setShowEdit(false); } }}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{showEdit ? 'Edit Survey Task' : 'Add Survey Task'}</DialogTitle>
            <div id="survey-dialog-description" className="sr-only">Add or edit a survey task details</div>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 py-4" aria-describedby="survey-dialog-description">
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold text-gray-700">Task Title *</Label>
              <Input className="h-10 rounded-xl" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 relative">
                <Label className="text-xs font-semibold text-gray-700">Surveyor *</Label>
                <div className="relative">
                  <Input 
                    className="h-10 rounded-xl"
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
                <Label className="text-xs font-semibold text-gray-700">Property ID (Optional)</Label>
                <div className="relative">
                  <Input 
                    className="h-10 rounded-xl"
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
                <Label className="text-xs font-semibold text-gray-700">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="h-10 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-xs font-semibold text-gray-700">Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                  <SelectTrigger className="h-10 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label className="text-xs font-semibold text-gray-700">Due Date</Label>
                <Input type="date" className="h-10 rounded-xl" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-xs font-semibold text-gray-700">Compensation (INR)</Label>
                <Input type="number" className="h-10 rounded-xl" value={form.compensation} onChange={(e) => setForm({ ...form, compensation: e.target.value })} placeholder="e.g. 5000" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold text-gray-700">Notes</Label>
              <Textarea className="rounded-xl" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Add instructions for the surveyor..." />
            </div>

            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={() => { setShowAdd(false); setShowEdit(false); }}>Cancel</Button>
              <Button type="submit" className="h-10 rounded-xl bg-[#005c42] hover:bg-[#004733] text-white">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
