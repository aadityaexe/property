'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export function AuditLogsTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const PAGE_SIZE = 15;

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
      if (search) p.set('search', search);

      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/audit-logs?${p}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setLogs(json.data);
        setTotal(json.total);
      }
    } catch (err) {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-4">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-primary" /> System Audit Logs
        </CardTitle>
        <p className="text-sm text-muted-foreground">Track all critical actions performed by team members and admins.</p>
      </CardHeader>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search action or user ID..."
            className="pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Button variant="outline" size="icon" onClick={loadLogs} title="Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : logs.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No audit logs found</div>
            ) : logs.map((log) => (
              <div key={log.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 text-[10px]">{log.action}</Badge>
                  <span className="text-[10px] text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm bg-secondary/20 p-2 rounded-md">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">User</p>
                    {log.user ? (
                      <div>
                        <p className="font-medium text-xs truncate">{`${log.user.firstName || ''} ${log.user.lastName || ''}`.trim() || 'No Name'}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{log.user.email}</p>
                      </div>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground">{log.userId}</span>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Target ID</p>
                    <p className="font-mono text-xs truncate">{log.targetId || '—'}</p>
                    <p className="text-[10px] text-muted-foreground">{log.ipAddress || '—'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>User / Performer</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target ID</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">No audit logs found</TableCell>
                </TableRow>
              ) : logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-sm">
                    {new Date(log.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs">
                    {log.user ? (
                      <div>
                        <p className="font-semibold text-foreground">{`${log.user.firstName || ''} ${log.user.lastName || ''}`.trim() || 'No Name'}</p>
                        <p className="text-[10px] text-muted-foreground">{log.user.email}</p>
                      </div>
                    ) : (
                      <span className="font-mono text-muted-foreground">{log.userId}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">{log.action}</Badge>
                  </TableCell>
                  <TableCell className="text-xs font-mono">{log.targetId || '—'}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{log.ipAddress || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
            <Button variant="outline" size="sm" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
