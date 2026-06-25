'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RefreshCw, Calendar, Clock, MapPin, User, Search } from 'lucide-react';
import { toast } from 'sonner';

const PAGE_SIZE = 15;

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
    confirmed: 'bg-[#e6f6ee] text-[#00a85a]',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-[#e8f0fe] text-[#1a73e8]',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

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

export function ToursTab() {
  const [tours, setTours] = useState<any[]>([]);
  const [toursTotal, setToursTotal] = useState(0);
  const [toursLoading, setToursLoading] = useState(false);
  const [tourStatus, setTourStatus] = useState('all');
  const [tourPage, setTourPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingTourId, setUpdatingTourId] = useState<string | null>(null);

  const loadTours = useCallback(async () => {
    setToursLoading(true);
    try {
      const p = new URLSearchParams({ page: String(tourPage), pageSize: String(PAGE_SIZE) });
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
  }, [tourPage, tourStatus]);

  useEffect(() => {
    loadTours();
  }, [loadTours]);

  async function handleUpdateTourStatus(id: string, status: string) {
    setUpdatingTourId(id);
    try {
      const res = await apiFetch(`/api/v1/admin/tours/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(`Tour ${status}`);
      loadTours();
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

  return (
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search property or user..."
            className="pl-9 w-full h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl focus-visible:ring-[#005c42]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={tourStatus} onValueChange={(v) => { setTourStatus(v); setTourPage(1); }}>
            <SelectTrigger className="w-[140px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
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
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl shrink-0" onClick={loadTours} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
        {/* Mobile View */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {toursLoading ? (
            <div className="py-12 text-center text-gray-400">Loading tours...</div>
          ) : filteredTours.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No tour bookings found</div>
          ) : filteredTours.map((t) => {
            const userNameStr = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() || t.user.email : '—';
            return (
              <div key={t.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50/50 transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm text-gray-900 truncate">{t.property?.title || '—'}</span>
                    <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" /> {t.property?.location || '—'}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(t.status)}`}>
                    {t.status}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                  <User className="h-3.5 w-3.5" /> {userNameStr}
                </div>
                <div className="flex gap-4 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Calendar className="h-3.5 w-3.5 text-[#005c42]" />
                    <span className="font-semibold text-gray-800">{t.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <Clock className="h-3.5 w-3.5 text-[#f29900]" />
                    <span className="font-semibold text-gray-800">{t.time}</span>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-50">
                  {t.status === 'pending' && (
                    <>
                      <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg font-medium bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700"
                        disabled={updatingTourId === t.id}
                        onClick={() => handleUpdateTourStatus(t.id, 'cancelled')}>
                        Cancel
                      </Button>
                      <Button size="sm" className="h-8 text-xs rounded-lg font-medium bg-[#005c42] hover:bg-[#004733] text-white shadow-md"
                        disabled={updatingTourId === t.id}
                        onClick={() => handleUpdateTourStatus(t.id, 'confirmed')}>
                        Confirm
                      </Button>
                    </>
                  )}
                  {t.status === 'confirmed' && (
                    <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg font-medium border-gray-200 shadow-sm"
                      disabled={updatingTourId === t.id}
                      onClick={() => handleUpdateTourStatus(t.id, 'completed')}>
                      Mark Completed
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b-gray-100 border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Property</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">User / Booker</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Date</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Time</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Notes</TableHead>
                <TableHead className="text-right font-semibold text-gray-500 py-3 px-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {toursLoading ? (
                <SkeletonRows cols={7} rows={6} />
              ) : filteredTours.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-gray-400">No tour bookings found</TableCell>
                </TableRow>
              ) : filteredTours.map((t) => {
                const userNameStr = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() || t.user.email : '—';
                return (
                  <TableRow key={t.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                    <TableCell className="py-3 px-4">
                      <p className="font-bold text-sm text-gray-900 max-w-[180px] truncate">{t.property?.title || '—'}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[180px]">{t.property?.location || '—'}</p>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <p className="font-medium text-gray-800">{userNameStr}</p>
                      <p className="text-xs text-gray-500">{t.user?.email || ''}</p>
                    </TableCell>
                    <TableCell className="py-3 px-4 font-semibold text-gray-800">{t.date}</TableCell>
                    <TableCell className="py-3 px-4 font-medium text-gray-700">{t.time}</TableCell>
                    <TableCell className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(t.status)}`}>
                        {t.status}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-xs font-medium text-gray-500 max-w-40 truncate">{t.notes || '—'}</TableCell>
                    <TableCell className="py-3 px-4 text-right">
                      {t.status === 'pending' && (
                        <div className="flex justify-end gap-1.5">
                          <Button size="sm" className="h-8 text-xs rounded-lg font-medium bg-[#005c42] hover:bg-[#004733] text-white shadow-sm"
                            disabled={updatingTourId === t.id}
                            onClick={() => handleUpdateTourStatus(t.id, 'confirmed')}>
                            Confirm
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg font-medium bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700"
                            disabled={updatingTourId === t.id}
                            onClick={() => handleUpdateTourStatus(t.id, 'cancelled')}>
                            Cancel
                          </Button>
                        </div>
                      )}
                      {t.status === 'confirmed' && (
                        <Button size="sm" variant="outline" className="h-8 text-xs rounded-lg font-medium border-gray-200 shadow-sm"
                          disabled={updatingTourId === t.id}
                          onClick={() => handleUpdateTourStatus(t.id, 'completed')}>
                          Mark Completed
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Controls */}
        {toursTotal > PAGE_SIZE && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 p-4 gap-4 bg-gray-50/30">
            <p className="text-xs text-gray-500 font-medium">
              Showing <span className="font-bold text-gray-900">{(tourPage - 1) * PAGE_SIZE + 1}</span> to <span className="font-bold text-gray-900">{Math.min(tourPage * PAGE_SIZE, toursTotal)}</span> of <span className="font-bold text-gray-900">{toursTotal}</span> tours
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={tourPage === 1} onClick={() => setTourPage(p => p - 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white shadow-sm">
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={tourPage * PAGE_SIZE >= toursTotal} onClick={() => setTourPage(p => p + 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white shadow-sm">
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
