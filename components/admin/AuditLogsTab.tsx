'use client';

import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, RefreshCw, AlertCircle, MoreHorizontal, X, User, Activity, MonitorSmartphone, MapPin, Hash } from 'lucide-react';
import { toast } from 'sonner';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

export function AuditLogsTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const PAGE_SIZE = 15;

  const loadLogs = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
      if (debouncedSearch) p.set('search', debouncedSearch);

      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/audit-logs?${p}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setLogs(json.data);
        setTotal(json.total);
        if (selectedItem) {
          const updated = (json.data || []).find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } catch (err) {
      toast.error('Failed to load audit logs');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [page, debouncedSearch, selectedItem]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const toggleSelectAll = () => {
    if (selectedIds.size === logs.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(logs.map((i) => i.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-primary" /> System Audit Logs
          </h1>
          <p className="text-sm text-gray-500 mt-1">Track all critical actions performed by team members and admins.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadLogs()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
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
                placeholder="Search action or user ID..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">User</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Target ID</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Time</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={6} />
                ) : logs.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No audit logs found.</TableCell></TableRow>
                ) : logs.map((log) => {
                  const isSelected = selectedIds.has(log.id);
                  const isPanelOpenForThis = selectedItem?.id === log.id;

                  return (
                    <TableRow 
                      key={log.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(log)}
                    >
                      
                      <TableCell className="py-4">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700">{log.action}</Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          {log.user ? (
                            <>
                              <span className="font-bold text-sm text-gray-900 leading-tight truncate">{`${log.user.firstName || ''} ${log.user.lastName || ''}`.trim() || 'No Name'}</span>
                              <span className="text-xs text-gray-500 truncate mt-0.5">{log.user.email}</span>
                            </>
                          ) : (
                            <span className="font-mono text-xs text-gray-500">{log.userId}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="font-mono text-xs text-gray-700 truncate max-w-[150px] block">{log.targetId || '—'}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs font-medium text-gray-600">{new Date(log.createdAt).toLocaleString()}</span>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedItem(log)}>View Details</DropdownMenuItem>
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
            ) : logs.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No audit logs found.</div>
            ) : logs.map((log) => {
              const isSelected = selectedIds.has(log.id);
              const isPanelOpenForThis = selectedItem?.id === log.id;
              
              return (
                <div 
                  key={log.id} 
                  onClick={() => setSelectedItem(log)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 self-start mb-1">{log.action}</Badge>
                        <span className="font-mono text-[10px] text-gray-500 break-all">{log.targetId || '—'}</span>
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
                          <DropdownMenuItem onClick={() => setSelectedItem(log)}>View Details</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex flex-col min-w-0 bg-gray-50 p-2 rounded-md border border-gray-100">
                      {log.user ? (
                        <>
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate flex items-center gap-1.5">
                            <User className="h-3 w-3 text-gray-400 shrink-0" />
                            {`${log.user.firstName || ''} ${log.user.lastName || ''}`.trim() || 'No Name'}
                          </span>
                          <span className="text-[11px] text-gray-500 truncate mt-0.5 ml-4.5">{log.user.email}</span>
                        </>
                      ) : (
                        <span className="font-mono text-xs text-gray-500 flex items-center gap-1.5">
                          <User className="h-3 w-3 text-gray-400 shrink-0" />
                          {log.userId}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <span>{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} logs
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-8 text-xs bg-white border-gray-200" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
              <Button variant="outline" size="sm" className="h-8 text-xs bg-white border-gray-200" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          </div>

        </div>

        {/* ─── Right Sidebar: Log Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Log Details</h3>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Action & Time */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <span className="self-start text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wide">
                    {selectedItem.action}
                  </span>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                    <span>{new Date(selectedItem.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                {/* Info Blocks */}
                <div className="space-y-4">
                  
                  {/* User Info */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      Performer
                    </h4>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      {selectedItem.user ? (
                        <>
                          <p className="font-bold text-sm text-gray-900">{`${selectedItem.user.firstName || ''} ${selectedItem.user.lastName || ''}`.trim() || 'No Name'}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{selectedItem.user.email}</p>
                        </>
                      ) : (
                        <p className="font-mono text-sm text-gray-700">{selectedItem.userId}</p>
                      )}
                    </div>
                  </div>

                  {/* Target Info */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Hash className="h-3.5 w-3.5" />
                      Target Entity
                    </h4>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <p className="font-mono text-sm text-gray-700 break-all">{selectedItem.targetId || 'None'}</p>
                    </div>
                  </div>

                  {/* Network Info */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <MonitorSmartphone className="h-3.5 w-3.5" />
                      IP Address
                    </h4>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <p className="font-mono text-sm text-gray-700">{selectedItem.ipAddress || 'Unknown'}</p>
                    </div>
                  </div>

                  {/* Details block if any JSON data exists */}
                  {selectedItem.details && (
                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                        <Activity className="h-3.5 w-3.5" />
                        Additional Details
                      </h4>
                      <div className="bg-gray-900 p-3 rounded-xl overflow-x-auto">
                        <pre className="text-xs text-green-400 font-mono">
                          {typeof selectedItem.details === 'object' 
                            ? JSON.stringify(selectedItem.details, null, 2) 
                            : selectedItem.details}
                        </pre>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
