'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Plus, RefreshCw, MoreHorizontal, MessageSquare, Edit, Ban, Shield, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: string;
  status: string;
  createdAt: string;
  profile?: { avatarUrl: string | null };
}

const ROLES = ['user', 'agent', 'surveyor', 'government', 'admin', 'renter'];
const STATUSES = ['active', 'suspended', 'banned'];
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

function roleCls(role: string): string {
  const m: Record<string, string> = {
    seller: 'bg-blue-100 text-blue-700',
    buyer: 'bg-green-100 text-[#005c42]',
    agent: 'bg-purple-100 text-purple-700',
    surveyor: 'bg-orange-100 text-orange-700',
    admin: 'bg-red-100 text-red-700',
    government: 'bg-yellow-100 text-yellow-700',
    renter: 'bg-teal-100 text-teal-700',
  };
  return m[role] ?? 'bg-gray-100 text-gray-700';
}

function statusCls(status: string): string {
  const m: Record<string, string> = {
    active: 'bg-[#e6f6ee] text-[#00a85a]',
    suspended: 'bg-red-100 text-red-700',
    banned: 'bg-red-200 text-red-800',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

function userName(u: Pick<AdminUser, 'firstName' | 'lastName' | 'email'>): string {
  const full = `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim();
  return full || u.email;
}

function SkeletonRows({ cols, rows = 8 }: { cols: number; rows?: number }) {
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

export function UsersTab({ setShowAddUser }: { setShowAddUser?: (v: boolean) => void }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('all');
  const [userStatus, setUserStatus] = useState('all');
  const [userPage, setUserPage] = useState(1);

  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgContent, setMsgContent] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const p = new URLSearchParams({ page: String(userPage), pageSize: String(PAGE_SIZE) });
      if (userSearch) p.set('search', userSearch);
      if (userRole !== 'all') p.set('role', userRole);
      if (userStatus !== 'all') p.set('status', userStatus);
      const res = await apiFetch(`/api/v1/admin/users?${p}`);
      if (res.ok) {
        const json = await res.json();
        setUsers(json.data);
        setUsersTotal(json.total);
      }
    } finally {
      setUsersLoading(false);
    }
  }, [userPage, userSearch, userRole, userStatus]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function quickUpdateUser(id: string, updates: Partial<AdminUser>) {
    try {
      const res = await apiFetch(`/api/v1/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update user');
      toast.success('User updated successfully');
      loadUsers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user');
    }
  }

  const handleMessageUser = (user: AdminUser) => {
    setSelectedUser(user);
    setShowMsgModal(true);
  }

  const handleSendMessage = async () => {
    if (!msgContent || !selectedUser) return;
    toast.success(`Message sent to ${userName(selectedUser)} (mock integration)`);
    setShowMsgModal(false);
    setMsgContent('');
    setSelectedUser(null);
  };

  return (
    <div className="space-y-4 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      
      {/* Top Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by name or email..."
            className="pl-9 w-full h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl focus-visible:ring-[#005c42]"
            value={userSearch}
            onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={userRole} onValueChange={(v) => { setUserRole(v); setUserPage(1); }}>
            <SelectTrigger className="w-[120px] sm:w-[140px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={userStatus} onValueChange={(v) => { setUserStatus(v); setUserPage(1); }}>
            <SelectTrigger className="w-[130px] sm:w-[150px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-10 w-10 p-0 border-gray-200 text-gray-600 bg-white shadow-sm rounded-xl shrink-0" onClick={loadUsers} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button className="h-10 bg-[#005c42] hover:bg-[#004733] text-white shadow-md font-medium rounded-xl px-5" onClick={() => setShowAddUser?.(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add User
          </Button>
        </div>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
        
        {/* Mobile View - Cards */}
        <div className="md:hidden flex flex-col divide-y divide-gray-100">
          {usersLoading ? (
            <div className="py-12 text-center text-gray-400">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No users found</div>
          ) : users.map((u) => (
            <div key={u.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50/50 transition-colors">
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border border-gray-200 bg-white shadow-sm">
                    {u.profile?.avatarUrl && <AvatarImage src={u.profile.avatarUrl} alt={userName(u)} className="object-cover" />}
                    <AvatarFallback className="bg-[#e6f6ee] text-[#005c42] text-sm font-bold">
                      {userName(u).substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col min-w-0">
                    <p className="font-bold text-sm text-gray-900 leading-tight truncate">{userName(u)}</p>
                    <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900 shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="rounded-xl shadow-lg border-gray-100">
                    <DropdownMenuItem onClick={() => handleMessageUser(u)}>
                      <MessageSquare className="mr-2 h-3.5 w-3.5 text-gray-400" /> Message
                    </DropdownMenuItem>
                    {u.status === 'active' && (
                      <DropdownMenuItem className="text-orange-600 focus:text-orange-700" onClick={() => quickUpdateUser(u.id, { status: 'suspended' })}>
                        <Ban className="mr-2 h-3.5 w-3.5" /> Suspend
                      </DropdownMenuItem>
                    )}
                    {u.status === 'suspended' && (
                      <DropdownMenuItem className="text-[#00a85a] focus:text-[#00a85a]" onClick={() => quickUpdateUser(u.id, { status: 'active' })}>
                        <UserCheck className="mr-2 h-3.5 w-3.5" /> Reactivate
                      </DropdownMenuItem>
                    )}
                    {u.status !== 'banned' && (
                      <DropdownMenuItem className="text-red-600 focus:text-red-700" onClick={() => quickUpdateUser(u.id, { status: 'banned' })}>
                        <Shield className="mr-2 h-3.5 w-3.5" /> Ban
                      </DropdownMenuItem>
                    )}
                    {u.status === 'banned' && (
                      <DropdownMenuItem className="text-[#00a85a] focus:text-[#00a85a]" onClick={() => quickUpdateUser(u.id, { status: 'active' })}>
                        <UserCheck className="mr-2 h-3.5 w-3.5" /> Unban
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-medium">Phone</span>
                  <span className="text-xs font-semibold text-gray-800">{u.phone || '--'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-medium">Joined</span>
                  <span className="text-xs font-semibold text-gray-800">
                    {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-gray-50 mt-1">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${roleCls(u.role)}`}>
                  {u.role}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(u.status)}`}>
                  {u.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b-gray-100 border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">User</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Role</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Status</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Phone</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Joined</TableHead>
                <TableHead className="text-right font-semibold text-gray-500 py-3 px-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                <SkeletonRows cols={6} rows={6} />
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-gray-400">No users found</TableCell>
                </TableRow>
              ) : users.map((u) => (
                <TableRow key={u.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-gray-200 bg-white shadow-sm">
                        {u.profile?.avatarUrl && <AvatarImage src={u.profile.avatarUrl} alt={userName(u)} className="object-cover" />}
                        <AvatarFallback className="bg-[#e6f6ee] text-[#005c42] text-xs font-bold">
                          {userName(u).substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <p className="font-bold text-sm text-gray-900 leading-tight truncate max-w-[200px]">{userName(u)}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${roleCls(u.role)}`}>
                      {u.role}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(u.status)}`}>
                      {u.status}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 px-4 font-medium text-gray-700">{u.phone || '--'}</TableCell>
                  <TableCell className="py-3 px-4 font-medium text-gray-700">
                    {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900 transition-colors">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl shadow-lg border-gray-100">
                        <DropdownMenuItem onClick={() => handleMessageUser(u)}>
                          <MessageSquare className="mr-2 h-3.5 w-3.5 text-gray-400" /> Message
                        </DropdownMenuItem>
                        {u.status === 'active' && (
                          <DropdownMenuItem className="text-orange-600 focus:text-orange-700" onClick={() => quickUpdateUser(u.id, { status: 'suspended' })}>
                            <Ban className="mr-2 h-3.5 w-3.5" /> Suspend
                          </DropdownMenuItem>
                        )}
                        {u.status === 'suspended' && (
                          <DropdownMenuItem className="text-[#00a85a] focus:text-[#00a85a]" onClick={() => quickUpdateUser(u.id, { status: 'active' })}>
                            <UserCheck className="mr-2 h-3.5 w-3.5" /> Reactivate
                          </DropdownMenuItem>
                        )}
                        {u.status !== 'banned' && (
                          <DropdownMenuItem className="text-red-600 focus:text-red-700" onClick={() => quickUpdateUser(u.id, { status: 'banned' })}>
                            <Shield className="mr-2 h-3.5 w-3.5" /> Ban
                          </DropdownMenuItem>
                        )}
                        {u.status === 'banned' && (
                          <DropdownMenuItem className="text-[#00a85a] focus:text-[#00a85a]" onClick={() => quickUpdateUser(u.id, { status: 'active' })}>
                            <UserCheck className="mr-2 h-3.5 w-3.5" /> Unban
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 p-4 gap-4 bg-gray-50/30">
          <p className="text-xs text-gray-500 font-medium">
            Showing <span className="font-bold text-gray-900">{Math.min((userPage - 1) * PAGE_SIZE + 1, usersTotal)}</span> to <span className="font-bold text-gray-900">{Math.min(userPage * PAGE_SIZE, usersTotal)}</span> of <span className="font-bold text-gray-900">{usersTotal}</span> users
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={userPage === 1}
              onClick={() => setUserPage(p => p - 1)}
              className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={userPage * PAGE_SIZE >= usersTotal}
              onClick={() => setUserPage(p => p + 1)}
              className="h-8 rounded-lg text-xs font-semibold border-gray-200 bg-white"
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={showMsgModal} onOpenChange={setShowMsgModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message {selectedUser ? userName(selectedUser) : 'User'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <textarea
              className="w-full p-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#005c42]"
              rows={4}
              placeholder="Type your message here..."
              value={msgContent}
              onChange={(e) => setMsgContent(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMsgModal(false)}>Cancel</Button>
            <Button className="bg-[#005c42] hover:bg-[#004733] text-white" onClick={handleSendMessage}>Send Message</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
