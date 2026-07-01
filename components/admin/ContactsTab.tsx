'use client';

import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, Phone, Mail, User, Clock, CheckCircle, RefreshCw, SlidersHorizontal, MoreVertical, X, Calendar, AlignLeft, Info } from 'lucide-react';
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

function statusCls(status: string): string {
  const m: Record<string, string> = {
    New: 'bg-[#e8f0fe] text-[#1a73e8]',
    Contacted: 'bg-[#fef4e6] text-[#f29900]',
    Resolved: 'bg-[#e6f4ea] text-[#1e8e3e]',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

function typeCls(type: string): string {
  if (type === 'Callback') return 'bg-indigo-100 text-indigo-700';
  return 'bg-slate-100 text-slate-700';
}

export function ContactsTab() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [statusFilter, setStatusFilter] = useState('all');

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedContact, setSelectedContact] = useState<any | null>(null);

  const loadContacts = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/contacts`);
      if (res.ok) {
        const json = await res.json();
        setContacts(json.data || []);
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => { loadContacts(false); }, [loadContacts]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await apiFetch(`/api/v1/admin/contacts`, { 
        method: 'PUT', 
        body: JSON.stringify({ id, status: newStatus }) 
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Contact marked as ${newStatus}`);
        setContacts(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
        if (selectedContact?.id === id) {
          setSelectedContact((prev: any) => prev ? { ...prev, status: newStatus } : null);
        }
      } else {
        toast.error(json.message || 'Failed to update contact');
      }
    } catch (err) {
      toast.error('Network error – could not update contact');
    }
  };

  const filtered = contacts.filter((c) => {
    const s = search.toLowerCase();
    const matchSearch = c.name.toLowerCase().includes(s) || c.phone.includes(s) || (c.email && c.email.toLowerCase().includes(s));
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map((c) => c.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Contact Requests</h1>
          <p className="text-sm text-gray-500 mt-1">Manage inquiries and callback requests</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadContacts()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedContact ? 'lg:mr-[340px]' : ''}`}>
          
          {/* Tabs / Filters Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, phone or email..."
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
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Contacted">Contacted</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Client</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={7} />
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="h-32 text-center text-gray-500">No contact requests found.</TableCell></TableRow>
                ) : filtered.map((c) => {
                  const isSelected = selectedIds.has(c.id);
                  const isPanelOpenForThis = selectedContact?.id === c.id;

                  return (
                    <TableRow 
                      key={c.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedContact(c)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400 shrink-0" />
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{c.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-sm text-gray-800 leading-tight truncate">{c.phone}</span>
                          <span className="text-xs text-gray-500 truncate">{c.email || ''}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${typeCls(c.type)}`}>
                          {c.type || 'Contact'}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(c.status)}`}>
                          {c.status}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedContact(c)}>View Details</DropdownMenuItem>
                            {c.status === 'New' && (
                              <DropdownMenuItem className="text-orange-600" onClick={() => handleUpdateStatus(c.id, 'Contacted')}>Mark Contacted</DropdownMenuItem>
                            )}
                            {c.status !== 'Resolved' && (
                              <DropdownMenuItem className="text-[#1e8e3e]" onClick={() => handleUpdateStatus(c.id, 'Resolved')}>Resolve</DropdownMenuItem>
                            )}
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
            ) : filtered.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No contact requests found.</div>
            ) : filtered.map((c) => {
              const isSelected = selectedIds.has(c.id);
              const isPanelOpenForThis = selectedContact?.id === c.id;
              
              return (
                <div 
                  key={c.id} 
                  onClick={() => setSelectedContact(c)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{c.name}</span>
                        <span className={`px-2 py-0.5 mt-1 self-start rounded text-[10px] font-bold uppercase tracking-wide ${typeCls(c.type)}`}>
                          {c.type || 'Contact'}
                        </span>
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
                          <DropdownMenuItem onClick={() => setSelectedContact(c)}>View Details</DropdownMenuItem>
                          {c.status === 'New' && (
                            <DropdownMenuItem className="text-orange-600" onClick={() => handleUpdateStatus(c.id, 'Contacted')}>Mark Contacted</DropdownMenuItem>
                          )}
                          {c.status !== 'Resolved' && (
                            <DropdownMenuItem className="text-[#1e8e3e]" onClick={() => handleUpdateStatus(c.id, 'Resolved')}>Resolve</DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="font-medium truncate">{c.phone}</span>
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="truncate">{c.email}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(c.status)}`}>{c.status}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filtered.length} contact(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Contact Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedContact ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedContact && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Request Details</h3>
                <button onClick={() => setSelectedContact(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Main Info */}
                <div className="flex flex-col gap-2 pb-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(selectedContact.status)}`}>
                      {selectedContact.status}
                    </span>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${typeCls(selectedContact.type)}`}>
                      {selectedContact.type || 'Contact'}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 leading-tight flex items-center gap-2">
                    <User className="h-5 w-5 text-gray-400" />
                    {selectedContact.name}
                  </h2>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                    <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>Received on {new Date(selectedContact.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">Contact Information</div>
                  {[
                    { icon: Phone, label: 'Phone', value: selectedContact.phone, link: `tel:${selectedContact.phone}` },
                    { icon: Mail, label: 'Email', value: selectedContact.email || '—', link: selectedContact.email ? `mailto:${selectedContact.email}` : undefined },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500 shrink-0">
                        <item.icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </div>
                      {item.link ? (
                        <a href={item.link} className="font-medium text-blue-600 hover:underline text-right">{item.value}</a>
                      ) : (
                        <span className="font-medium text-gray-900 text-right">{item.value}</span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Message */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">Message</div>
                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 min-h-[100px] whitespace-pre-wrap">
                    {selectedContact.message || <span className="text-gray-400 italic">No message provided by the user.</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className="border-t border-gray-100 pt-4 space-y-2">
                  {selectedContact.status === 'New' && (
                    <Button 
                      variant="outline"
                      className="w-full border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800" 
                      onClick={() => handleUpdateStatus(selectedContact.id, 'Contacted')}
                    >
                      Mark as Contacted
                    </Button>
                  )}
                  {selectedContact.status !== 'Resolved' && (
                    <Button 
                      className="w-full bg-[#1e8e3e] hover:bg-[#156f2f] text-white" 
                      onClick={() => handleUpdateStatus(selectedContact.id, 'Resolved')}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Resolve Request
                    </Button>
                  )}
                  <Button variant="outline" className="w-full" asChild>
                    <a href={`tel:${selectedContact.phone}`}>
                      <Phone className="h-4 w-4 mr-2" />
                      Call User
                    </a>
                  </Button>
                </div>

              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
