'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Network, RefreshCw, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { LeadAssignmentModal } from './LeadAssignmentModal';

export function AssignmentsTab() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const PAGE_SIZE = 15;

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/leads/assign?${p}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setAssignments(json.data);
        setTotal(json.total);
      }
    } catch (err) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  return (
    <div className="space-y-4">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Network className="h-5 w-5 text-primary" /> Lead Assignments
        </CardTitle>
        <p className="text-sm text-muted-foreground">View and manage the distribution of leads to agents.</p>
      </CardHeader>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="icon" onClick={loadAssignments} title="Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button size="sm" className="gap-1" onClick={() => setIsModalOpen(true)}>
          <UserCheck className="h-4 w-4" /> New Assignment
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : assignments.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No assignments found</div>
            ) : assignments.map((assignment) => {
              const leadUser = assignment.inquiry?.user;
              const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'Guest';
              return (
                <div key={assignment.id} className="p-4 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">{leadName}</span>
                      <span className="text-xs text-muted-foreground">{assignment.inquiry?.property?.title || '—'}</span>
                    </div>
                    <Badge variant="outline" className={assignment.status === 'active' ? 'bg-emerald-50 text-emerald-700 text-[10px]' : 'bg-gray-50 text-gray-700 text-[10px]'}>
                      {assignment.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm bg-secondary/20 p-2 rounded-md">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Agent</p>
                      <p className="font-medium text-xs truncate">{assignment.agent?.firstName} {assignment.agent?.lastName}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{assignment.agent?.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Assigned At</p>
                      <p className="font-medium text-xs">{new Date(assignment.assignedAt).toLocaleDateString('en-IN')}</p>
                      <p className="text-[10px] text-muted-foreground truncate">By: {assignment.assignedBy?.firstName || 'System'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead>Lead Name</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Assigned Agent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned At</TableHead>
                <TableHead>Assigned By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : assignments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No assignments found</TableCell>
                </TableRow>
              ) : assignments.map((assignment) => {
                const leadUser = assignment.inquiry?.user;
                const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'Guest';
                return (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">{leadName}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{assignment.inquiry?.property?.title || '—'}</TableCell>
                    <TableCell>
                      <p className="font-medium text-sm">{assignment.agent?.firstName} {assignment.agent?.lastName}</p>
                      <p className="text-xs text-muted-foreground">{assignment.agent?.email}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={assignment.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-700'}>
                        {assignment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(assignment.assignedAt).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell className="text-sm">{assignment.assignedBy?.firstName || 'System'}</TableCell>
                  </TableRow>
                );
              })}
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

      <LeadAssignmentModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        onSuccess={loadAssignments} 
      />
    </div>
  );
}
