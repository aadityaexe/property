'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { RefreshCw, Calendar, Clock, MapPin, User, Search, SlidersHorizontal, MoreVertical, X, Home, AlignLeft } from 'lucide-react';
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
    pending: 'bg-[#fef4e6] text-[#f29900]',
    confirmed: 'bg-[#e6f4ea] text-[#1e8e3e]',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-blue-100 text-blue-700',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

export function ToursTab() {
  const [tours, setTours] = useState<any[]>([]);
  const [toursTotal, setToursTotal] = useState(0);
  const [toursLoading, setToursLoading] = useState(false);
  const [tourStatus, setTourStatus] = useState('all');
  const [tourPage, setTourPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingTourId, setUpdatingTourId] = useState<string | null>(null);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedTour, setSelectedTour] = useState<any | null>(null);

  const loadTours = useCallback(async (showLoading = true) => {
    setToursLoading(true);
    try {
      const p = new URLSearchParams({ page: String(tourPage), pageSize: String(pageSize) });
      if (tourStatus !== 'all') p.set('status', tourStatus);
      const res = await apiFetch(`/api/v1/admin/tours?${p}`);
      if (res.ok) {
        const json = await res.json();
        setTours(json.data);
        setToursTotal(json.total);
      }
    } finally {
      setToursLoading(false);
    }
  }, [tourPage, pageSize, tourStatus]);

  useEffect(() => {
    loadTours();
  }, [loadTours]);

  async function handleUpdateTourStatus(id: string, status: string) {
    setUpdatingTourId(id);
    try {
      const res = await apiFetch(`/api/v1/admin/tours`, {
        method: 'PUT',
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(`Tour ${status}`);
      loadTours(false);
      if (selectedTour?.id === id) {
        setSelectedTour((prev: any) => prev ? { ...prev, status } : null);
      }
    } catch {
      toast.error('Failed to update tour');
    } finally {
      setUpdatingTourId(null);
    }
  }

  // Frontend search filter for property title or user name
  const filteredTours = useMemo(() => {
    if (!searchQuery) return tours;
    const lowerQ = searchQuery.toLowerCase();
    return tours.filter((t) => {
      const userName = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() : '';
      const userEmail = t.user?.email ?? '';
      const propTitle = t.property?.title ?? '';
      return (
        userName.toLowerCase().includes(lowerQ) ||
        userEmail.toLowerCase().includes(lowerQ) ||
        propTitle.toLowerCase().includes(lowerQ)
      );
    });
  }, [tours, searchQuery]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTours.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredTours.map((t) => t.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Tour Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage physical and virtual property tours</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadTours()}>
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedTour ? 'lg:mr-[340px]' : ''}`}>
          
          {/* Tabs / Filters Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search property or user..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={tourStatus} onValueChange={(v) => { setTourStatus(v); setTourPage(1); }}>
              <SelectTrigger className="w-[140px] h-9 border-gray-200 bg-white shadow-sm text-sm">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">User</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date & Time</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {toursLoading ? (
                  <TableSkeleton columns={6} />
                ) : filteredTours.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No tours found.</TableCell></TableRow>
                ) : filteredTours.map((t) => {
                  const isSelected = selectedIds.has(t.id);
                  const isPanelOpenForThis = selectedTour?.id === t.id;
                  const userNameStr = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() || t.user.email : '—';

                  return (
                    <TableRow 
                      key={t.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedTour(t)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate max-w-[200px]">{t.property?.title || '—'}</span>
                          <span className="text-xs text-gray-500 truncate max-w-[200px] flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3" /> {t.property?.location || '—'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-sm text-gray-800 leading-tight truncate">{userNameStr}</span>
                          <span className="text-xs text-gray-500 truncate">{t.user?.email || ''}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-xs">
                            <Calendar className="h-3.5 w-3.5 text-[#004733]" />
                            <span className="font-semibold text-gray-800">{t.date}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs">
                            <Clock className="h-3.5 w-3.5 text-orange-600" />
                            <span className="font-medium text-gray-600">{t.time}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(t.status)}`}>
                          {t.status}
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
                            <DropdownMenuItem onClick={() => setSelectedTour(t)}>View Details</DropdownMenuItem>
                            {t.status === 'pending' && (
                              <>
                                <DropdownMenuItem className="text-[#1e8e3e]" onClick={() => handleUpdateTourStatus(t.id, 'confirmed')}>Confirm Tour</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600" onClick={() => handleUpdateTourStatus(t.id, 'cancelled')}>Cancel Tour</DropdownMenuItem>
                              </>
                            )}
                            {t.status === 'confirmed' && (
                              <DropdownMenuItem className="text-blue-600" onClick={() => handleUpdateTourStatus(t.id, 'completed')}>Mark Completed</DropdownMenuItem>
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
            {toursLoading ? (
              <CardSkeleton />
            ) : filteredTours.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No tours found.</div>
            ) : filteredTours.map((t) => {
              const isSelected = selectedIds.has(t.id);
              const isPanelOpenForThis = selectedTour?.id === t.id;
              const userNameStr = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() || t.user.email : '—';
              
              return (
                <div 
                  key={t.id} 
                  onClick={() => setSelectedTour(t)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{t.property?.title || '—'}</span>
                        <span className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {t.property?.location || '—'}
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
                          <DropdownMenuItem onClick={() => setSelectedTour(t)}>View Details</DropdownMenuItem>
                          {t.status === 'pending' && (
                            <>
                              <DropdownMenuItem className="text-[#1e8e3e]" onClick={() => handleUpdateTourStatus(t.id, 'confirmed')}>Confirm Tour</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => handleUpdateTourStatus(t.id, 'cancelled')}>Cancel Tour</DropdownMenuItem>
                            </>
                          )}
                          {t.status === 'confirmed' && (
                            <DropdownMenuItem className="text-blue-600" onClick={() => handleUpdateTourStatus(t.id, 'completed')}>Mark Completed</DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pl-7 mt-1">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">User</span>
                      <span className="font-medium text-xs text-gray-800 leading-tight truncate">{userNameStr}</span>
                      <span className="text-[10px] text-gray-500 truncate">{t.user?.email || ''}</span>
                    </div>
                    <div className="flex flex-col min-w-0 gap-1">
                      <div className="flex items-center gap-1 text-xs">
                        <Calendar className="h-3 w-3 text-[#004733]" />
                        <span className="font-semibold text-gray-800">{t.date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Clock className="h-3 w-3 text-orange-600" />
                        <span className="font-medium text-gray-600">{t.time}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-100 pl-7">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(t.status)}`}>
                      {t.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {toursTotal === 0 ? 0 : (tourPage - 1) * pageSize + 1} to {Math.min(tourPage * pageSize, toursTotal)} of {toursTotal} tours
            </span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={tourPage === 1} onClick={() => setTourPage(p => p - 1)}>&lt;</Button>
              {Array.from({ length: Math.min(5, Math.ceil(toursTotal / pageSize)) }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button 
                    key={pageNum}
                    variant={tourPage === pageNum ? "default" : "outline"}
                    size="sm" 
                    className={`h-8 w-8 p-0 ${tourPage === pageNum ? 'bg-[#004733] text-white hover:bg-[#003324] border-none' : 'text-gray-600'}`}
                    onClick={() => setTourPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={tourPage * pageSize >= toursTotal} onClick={() => setTourPage(p => p + 1)}>&gt;</Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rows</span>
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setTourPage(1); }}>
                <SelectTrigger className="h-8 w-16 text-xs bg-white"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="15">15</SelectItem><SelectItem value="30">30</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar: Tour Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedTour ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedTour && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Tour Details</h3>
                <button onClick={() => setSelectedTour(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Main Info */}
                <div className="flex flex-col gap-2 pb-2">
                  <span className={`self-start px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide mb-1 ${statusCls(selectedTour.status)}`}>
                    {selectedTour.status}
                  </span>
                  <h2 className="text-lg font-bold text-gray-900 leading-tight">
                    {selectedTour.property?.title || 'Unknown Property'}
                  </h2>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                    <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>{selectedTour.property?.location || 'No location provided'}</span>
                  </div>
                </div>

                {/* Scheduling Details */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">Scheduling</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      <Calendar className="h-4 w-4 text-[#004733]" />
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-medium uppercase">Date</span>
                        <span className="text-sm font-semibold text-gray-900">{selectedTour.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-medium uppercase">Time</span>
                        <span className="text-sm font-semibold text-gray-900">{selectedTour.time}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User Details */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">User Details</div>
                  {[
                    { icon: User, label: 'Name', value: selectedTour.user ? `${selectedTour.user.firstName ?? ''} ${selectedTour.user.lastName ?? ''}`.trim() : '—' },
                    { icon: Home, label: 'Email', value: selectedTour.user?.email || '—' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500 shrink-0">
                        <item.icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </div>
                      <span className="font-medium text-gray-900 text-right">{item.value}</span>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-900">Notes</div>
                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 min-h-20 whitespace-pre-wrap">
                    {selectedTour.notes || <span className="text-gray-400 italic">No notes provided.</span>}
                  </div>
                </div>

                {/* Actions */}
                {selectedTour.status === 'pending' && (
                  <div className="border-t border-gray-100 pt-4 flex gap-2">
                    <Button 
                      className="flex-1 bg-[#004733] hover:bg-[#003324] text-white" 
                      onClick={() => handleUpdateTourStatus(selectedTour.id, 'confirmed')}
                      disabled={updatingTourId === selectedTour.id}
                    >
                      Confirm Tour
                    </Button>
                    <Button 
                      variant="outline"
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" 
                      onClick={() => handleUpdateTourStatus(selectedTour.id, 'cancelled')}
                      disabled={updatingTourId === selectedTour.id}
                    >
                      Cancel Tour
                    </Button>
                  </div>
                )}
                {selectedTour.status === 'confirmed' && (
                  <div className="border-t border-gray-100 pt-4">
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
                      onClick={() => handleUpdateTourStatus(selectedTour.id, 'completed')}
                      disabled={updatingTourId === selectedTour.id}
                    >
                      Mark as Completed
                    </Button>
                  </div>
                )}

              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
