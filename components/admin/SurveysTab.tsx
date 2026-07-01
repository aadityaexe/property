'use client';

import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, Plus, Trash2, Edit, RefreshCw, SlidersHorizontal, MoreVertical, X, Calendar, ClipboardList, MapPin, User, IndianRupee, Building } from 'lucide-react';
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

const EMPTY_SURVEY = { title: '', taskType: 'property_inspection', surveyorId: '', propertyId: '', priority: 'medium', status: 'assigned', dueDate: '', notes: '', compensation: '' };
const STATUSES = ['assigned', 'in_progress', 'completed', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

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
  const debouncedSearch = useDebounce(search, 500);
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

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedSurvey, setSelectedSurvey] = useState<any | null>(null);

  const loadProperties = useCallback(async (showLoading = true) => {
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

  useEffect(() => { loadProperties(false); }, [loadProperties]);

  const loadSurveyors = useCallback(async (showLoading = true) => {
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

  useEffect(() => { loadSurveyors(false); }, [loadSurveyors]);

  const loadSurveys = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/surveys?search=${debouncedSearch}&status=${statusFilter}`);
      if (res.ok) {
        const json = await res.json();
        setSurveys(json.data || []);
        // Update selected survey if it exists
        if (selectedSurvey) {
          const updated = json.data.find((s: any) => s.id === selectedSurvey.id);
          if (updated) setSelectedSurvey(updated);
        }
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [debouncedSearch, statusFilter]); // selectedSurvey deliberately omitted to avoid infinite loops

  useEffect(() => { loadSurveys(false); }, [loadSurveys]);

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
        loadSurveys(false);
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
        if (selectedSurvey?.id === id) setSelectedSurvey(null);
        loadSurveys(false);
      } else {
        toast.error(json.message || 'Failed to delete survey');
      }
    } catch (err) {
      toast.error('Network error – could not delete survey');
    }
  };

  const handleQuickUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await apiFetch('/api/v1/admin/surveys', {
        method: 'PUT',
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Status updated to ${newStatus}`);
        loadSurveys(false);
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      toast.error('Network error');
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

  const toggleSelectAll = () => {
    if (selectedIds.size === surveys.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(surveys.map((s) => s.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Surveys & Inspections</h1>
          <p className="text-sm text-gray-500 mt-1">Manage survey tasks and assign surveyors</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadSurveys()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={() => { setForm(EMPTY_SURVEY); setSurveyorSearch(''); setPropertySearch(''); setShowAdd(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Survey
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">

        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedSurvey ? 'lg:mr-[380px]' : ''}`}>

          {/* Tabs / Filters Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search surveys by title or surveyor..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] h-9 border-gray-200 bg-white shadow-sm text-sm">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" className="h-9 px-3 bg-white text-gray-700 font-semibold border-gray-200 shadow-sm hidden sm:flex">
              <SlidersHorizontal className="mr-2 h-4 w-4 text-gray-500" />
              More Filters
            </Button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Task / Title</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Surveyor</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Priority / Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={7} />
                ) : surveys.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="h-32 text-center text-gray-500">No surveys found.</TableCell></TableRow>
                ) : surveys.map((s) => {
                  const isSelected = selectedIds.has(s.id);
                  const isPanelOpenForThis = selectedSurvey?.id === s.id;

                  return (
                    <TableRow
                      key={s.id}
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedSurvey(s)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0 max-w-[200px]">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{s.title}</span>
                          <span className="text-xs font-semibold text-[#005c42] uppercase tracking-wide mt-0.5">{s.taskType.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="font-medium text-sm text-gray-800 leading-tight truncate">
                            {s.surveyor ? `${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''}`.trim() || s.surveyor.email : 'Unknown'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {s.property ? (
                          <div className="flex flex-col min-w-0 max-w-[200px]">
                            <span className="font-medium text-sm text-gray-900 leading-tight truncate">{s.property.title}</span>
                            <span className="text-xs text-gray-500 truncate">{s.property.location}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs italic">No property linked</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1.5 items-start">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(s.status)}`}>
                            {s.status.replace('_', ' ')}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${priorityCls(s.priority)}`}>
                            {s.priority}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          {s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '—'}
                        </div>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedSurvey(s)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(s)}>Edit Survey</DropdownMenuItem>
                            {s.status !== 'completed' && <DropdownMenuItem className="text-[#00a85a]" onClick={() => handleQuickUpdateStatus(s.id, 'completed')}>Mark Completed</DropdownMenuItem>}
                            {s.status !== 'cancelled' && <DropdownMenuItem className="text-red-600" onClick={() => handleQuickUpdateStatus(s.id, 'cancelled')}>Cancel Survey</DropdownMenuItem>}
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>Delete Survey</DropdownMenuItem>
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
            ) : surveys.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No surveys found.</div>
            ) : surveys.map((s) => {
              const isSelected = selectedIds.has(s.id);
              const isPanelOpenForThis = selectedSurvey?.id === s.id;
              
              return (
                <div 
                  key={s.id} 
                  onClick={() => setSelectedSurvey(s)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{s.title}</span>
                        <span className="text-[11px] font-bold text-[#005c42] uppercase tracking-wide mt-1">{s.taskType.replace('_', ' ')}</span>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedSurvey(s)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(s)}>Edit Survey</DropdownMenuItem>
                          {s.status !== 'completed' && <DropdownMenuItem className="text-[#00a85a]" onClick={() => handleQuickUpdateStatus(s.id, 'completed')}>Mark Completed</DropdownMenuItem>}
                          {s.status !== 'cancelled' && <DropdownMenuItem className="text-red-600" onClick={() => handleQuickUpdateStatus(s.id, 'cancelled')}>Cancel Survey</DropdownMenuItem>}
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>Delete Survey</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="font-medium truncate">{s.surveyor ? `${s.surveyor.firstName || ''} ${s.surveyor.lastName || ''}`.trim() || s.surveyor.email : 'Unassigned'}</span>
                    </div>
                    {s.property && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Building className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="font-medium truncate">{s.property.title}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(s.status)}`}>{s.status.replace('_', ' ')}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${priorityCls(s.priority)}`}>{s.priority}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      {s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {surveys.length} survey(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Survey Details ─── */}
        <div
          className={`fixed inset-y-0 right-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-[100] ${selectedSurvey ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}
        >
          {selectedSurvey && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Survey Details</h3>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-blue-600" onClick={() => openEdit(selectedSurvey)}>
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <button onClick={() => setSelectedSurvey(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">

                {/* Main Info */}
                <div className="flex flex-col gap-2 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(selectedSurvey.status)}`}>
                      {selectedSurvey.status.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${priorityCls(selectedSurvey.priority)}`}>
                      {selectedSurvey.priority} Priority
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 leading-tight">
                    {selectedSurvey.title}
                  </h2>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                    <ClipboardList className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="font-semibold text-[#005c42] uppercase tracking-wide text-xs">{selectedSurvey.taskType.replace('_', ' ')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                    <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>Due: {selectedSurvey.dueDate ? new Date(selectedSurvey.dueDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'No due date'}</span>
                  </div>
                </div>

                {/* Assignment Details */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Assignment Details</h4>

                  {/* Surveyor */}
                  <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div className="bg-white p-2 rounded-lg border border-gray-200 shrink-0">
                      <User className="h-4 w-4 text-gray-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500 font-medium">Assigned Surveyor</span>
                      <span className="text-sm font-bold text-gray-900 mt-0.5">
                        {selectedSurvey.surveyor ? `${selectedSurvey.surveyor.firstName || ''} ${selectedSurvey.surveyor.lastName || ''}`.trim() || selectedSurvey.surveyor.email : 'Unknown Surveyor'}
                      </span>
                      {selectedSurvey.surveyor?.email && <span className="text-xs text-gray-500">{selectedSurvey.surveyor.email}</span>}
                    </div>
                  </div>

                  {/* Property */}
                  {selectedSurvey.property ? (
                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div className="bg-white p-2 rounded-lg border border-gray-200 shrink-0">
                        <MapPin className="h-4 w-4 text-gray-500" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-500 font-medium">Target Property</span>
                        <span className="text-sm font-bold text-gray-900 mt-0.5">{selectedSurvey.property.title}</span>
                        <span className="text-xs text-gray-500">{selectedSurvey.property.location}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 bg-gray-50/50 p-3 rounded-xl border border-dashed border-gray-200">
                      <div className="bg-white p-2 rounded-lg border border-gray-200 shrink-0">
                        <MapPin className="h-4 w-4 text-gray-300" />
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="text-sm font-medium text-gray-500 italic">No property linked to this survey</span>
                      </div>
                    </div>
                  )}

                  {/* Compensation */}
                  {selectedSurvey.compensation && (
                    <div className="flex items-start gap-3 bg-green-50 p-3 rounded-xl border border-green-100">
                      <div className="bg-white p-2 rounded-lg border border-green-200 shrink-0">
                        <IndianRupee className="h-4 w-4 text-green-600" />
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="text-xs text-green-700 font-medium">Compensation</span>
                        <span className="text-sm font-bold text-green-900 mt-0.5">₹{Number(selectedSurvey.compensation).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Instructions / Notes</h4>
                  <div className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100 min-h-[100px] whitespace-pre-wrap leading-relaxed">
                    {selectedSurvey.notes || <span className="text-gray-400 italic">No additional notes or instructions provided.</span>}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>

                  <div className="grid grid-cols-2 gap-2">
                    {selectedSurvey.status !== 'assigned' && (
                      <Button variant="outline" className="w-full h-9 border-purple-200 text-purple-700 hover:bg-purple-50" onClick={() => handleQuickUpdateStatus(selectedSurvey.id, 'assigned')}>
                        Mark Assigned
                      </Button>
                    )}
                    {selectedSurvey.status !== 'in_progress' && (
                      <Button variant="outline" className="w-full h-9 border-blue-200 text-blue-700 hover:bg-blue-50" onClick={() => handleQuickUpdateStatus(selectedSurvey.id, 'in_progress')}>
                        Mark In Progress
                      </Button>
                    )}
                    {selectedSurvey.status !== 'completed' && (
                      <Button className="w-full h-9 bg-[#00a85a] hover:bg-[#008f4c] text-white" onClick={() => handleQuickUpdateStatus(selectedSurvey.id, 'completed')}>
                        Mark Completed
                      </Button>
                    )}
                    {selectedSurvey.status !== 'cancelled' && (
                      <Button variant="outline" className="w-full h-9 border-red-200 text-red-700 hover:bg-red-50" onClick={() => handleQuickUpdateStatus(selectedSurvey.id, 'cancelled')}>
                        Cancel Survey
                      </Button>
                    )}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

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

            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold text-gray-700">Task Type *</Label>
              <Select value={form.taskType} onValueChange={(v) => setForm({ ...form, taskType: v })}>
                <SelectTrigger className="h-10 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="property_inspection">Property Inspection</SelectItem>
                  <SelectItem value="document_verification">Document Verification</SelectItem>
                  <SelectItem value="tenant_background_check">Tenant Background Check</SelectItem>
                  <SelectItem value="market_valuation">Market Valuation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 relative">
                <Label className="text-xs font-semibold text-gray-700">Surveyor *</Label>
                <Select value={form.surveyorId} onValueChange={(val) => setForm({ ...form, surveyorId: val })}>
                  <SelectTrigger className="w-full h-10 rounded-xl">
                    <SelectValue placeholder="Select surveyor..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {surveyors.length === 0 ? (
                      <div className="p-2 text-xs text-muted-foreground text-center">No surveyors found</div>
                    ) : (
                      surveyors.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.firstName || ''} {s.lastName || ''} ({s.email})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2 relative">
                <Label className="text-xs font-semibold text-gray-700">Property ID (Optional)</Label>
                <Select value={form.propertyId} onValueChange={(val) => setForm({ ...form, propertyId: val })}>
                  <SelectTrigger className="w-full h-10 rounded-xl">
                    <SelectValue placeholder="Select property..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    <SelectItem value="none">None (General Task)</SelectItem>
                    {properties.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title || 'Untitled Property'} - {p.location || 'Unknown Location'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
