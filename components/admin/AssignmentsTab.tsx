'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Network, RefreshCw, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { LeadAssignmentModal } from './LeadAssignmentModal';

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
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-[#e6f6ee] flex items-center justify-center shrink-0">
            <Network className="h-5 w-5 text-[#005c42]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Lead Assignments</h2>
            <p className="text-xs text-gray-500">Manage distribution of leads to agents.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl" onClick={loadAssignments} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button className="h-10 px-4 bg-[#005c42] hover:bg-[#004733] text-white shadow-md font-semibold rounded-xl text-sm gap-1.5" onClick={() => setIsModalOpen(true)}>
            <UserCheck className="h-4 w-4" /> New Assignment
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
        {/* Mobile View - Cards */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400">Loading assignments...</div>
          ) : assignments.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No assignments found</div>
          ) : assignments.map((assignment) => {
            const leadUser = assignment.inquiry?.user;
            const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'Guest';
            return (
              <div key={assignment.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50/50 transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Lead Name</span>
                    <span className="font-bold text-sm text-gray-900 truncate">{leadName}</span>
                    <span className="text-xs text-gray-500 mt-0.5 truncate">{assignment.inquiry?.property?.title || '—'}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${assignment.status === 'active' ? 'bg-[#e6f6ee] text-[#00a85a]' : 'bg-gray-100 text-gray-600'}`}>
                    {assignment.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 bg-gray-50 p-2.5 rounded-xl">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Agent</span>
                    <span className="font-semibold text-xs text-gray-900 truncate">{assignment.agent?.firstName} {assignment.agent?.lastName}</span>
                    <span className="text-[10px] text-gray-500 truncate">{assignment.agent?.email}</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-0.5">Assigned At</span>
                    <span className="font-semibold text-xs text-gray-900">{new Date(assignment.assignedAt).toLocaleDateString('en-IN')}</span>
                    <span className="text-[10px] text-gray-500 truncate">By: {assignment.assignedBy?.firstName || 'System'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b-gray-100 border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Lead Name</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Property</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Assigned Agent</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Assigned At</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Assigned By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <SkeletonRows cols={6} />
              ) : assignments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-gray-400">No assignments found</TableCell>
                </TableRow>
              ) : assignments.map((assignment) => {
                const leadUser = assignment.inquiry?.user;
                const leadName = leadUser ? `${leadUser.firstName || ''} ${leadUser.lastName || ''}`.trim() || leadUser.email : 'Guest';
                return (
                  <TableRow key={assignment.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                    <TableCell className="py-3 px-4">
                      <p className="font-bold text-sm text-gray-900">{leadName}</p>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-xs text-gray-600 max-w-[200px] truncate">
                      {assignment.inquiry?.property?.title || '—'}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <p className="font-semibold text-gray-800">{assignment.agent?.firstName} {assignment.agent?.lastName}</p>
                      <p className="text-xs text-gray-500">{assignment.agent?.email}</p>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${assignment.status === 'active' ? 'bg-[#e6f6ee] text-[#00a85a]' : 'bg-gray-100 text-gray-600'}`}>
                        {assignment.status}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4 font-semibold text-gray-800">
                      {new Date(assignment.assignedAt).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-gray-700">
                      {assignment.assignedBy?.firstName || 'System'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {total > PAGE_SIZE && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 p-4 gap-4 bg-gray-50/30">
            <p className="text-xs text-gray-500 font-medium">
              Showing <span className="font-bold text-gray-900">{(page - 1) * PAGE_SIZE + 1}</span> to <span className="font-bold text-gray-900">{Math.min(page * PAGE_SIZE, total)}</span> of <span className="font-bold text-gray-900">{total}</span>
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white">
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)} className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white">
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <LeadAssignmentModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        onSuccess={loadAssignments} 
      />
    </div>
  );
}
