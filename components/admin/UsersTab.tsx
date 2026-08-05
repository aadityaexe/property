'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, Plus, RefreshCw, MoreHorizontal, MessageSquare, Edit, Ban, Shield, UserCheck, X, Mail, Phone, Calendar, SlidersHorizontal, UserPlus, Users, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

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
    active: 'bg-[#e6f4ea] text-[#1e8e3e]',
    suspended: 'bg-red-100 text-red-700',
    banned: 'bg-red-200 text-red-800',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

function userName(u: Pick<AdminUser, 'firstName' | 'lastName' | 'email'>): string {
  const full = `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim();
  return full || u.email;
}

export function UsersTab({ setShowAddUser }: { setShowAddUser?: (v: boolean) => void }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const debouncedUserSearch = useDebounce(userSearch, 500);
  const [userRole, setUserRole] = useState('all');
  const [userStatus, setUserStatus] = useState('all');
  const [userPage, setUserPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgContent, setMsgContent] = useState('');

  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState<Partial<AdminUser>>({});
  const [isSaving, setIsSaving] = useState(false);
  
  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const loadUsers = useCallback(async (showLoading = true) => {
    setUsersLoading(true);
    try {
      const p = new URLSearchParams({ page: String(userPage), pageSize: String(pageSize) });
      if (debouncedUserSearch) p.set('search', debouncedUserSearch);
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
  }, [userPage, pageSize, debouncedUserSearch, userRole, userStatus]);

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
      loadUsers(false);
      if (selectedUser?.id === id) {
        setSelectedUser(prev => prev ? { ...prev, ...updates } : null);
      }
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

  const handleEditUser = (user: AdminUser) => {
    setEditData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'user',
      status: user.status || 'active',
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedUser) return;
    setIsSaving(true);
    try {
      const res = await apiFetch(`/api/v1/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        body: JSON.stringify(editData),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.message || 'Failed to update user');
      }
      toast.success('User updated successfully');
      loadUsers(false);
      setSelectedUser({ ...selectedUser, ...editData });
      setShowEditModal(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === users.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(users.map(u => u.id)));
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage accounts, roles, and permissions</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" tooltip="Refresh user list" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadUsers()}>
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
          <Button tooltip="Add new user account" className="bg-[#004733] hover:bg-[#003324] text-white" onClick={() => setShowAddUser?.(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add User
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedUser ? 'lg:mr-[340px]' : ''}`}>
          
          {/* Tabs / Filters Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name or email..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={userSearch}
                onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
              />
            </div>
            <Select value={userRole} onValueChange={(v) => { setUserRole(v); setUserPage(1); }}>
              <SelectTrigger className="w-[130px] h-9 border-gray-200 bg-white shadow-sm text-sm">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={userStatus} onValueChange={(v) => { setUserStatus(v); setUserPage(1); }}>
              <SelectTrigger className="w-[130px] h-9 border-gray-200 bg-white shadow-sm text-sm">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" tooltip="Show additional search filters" className="h-9 px-3 bg-white text-gray-700 font-semibold border-gray-200 shadow-sm hidden sm:flex">
              <SlidersHorizontal className="mr-2 h-4 w-4 text-gray-500" />
              More Filters
            </Button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">User</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Phone</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Joined</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersLoading ? (
                  <TableSkeleton columns={7} />
                ) : users.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="h-32 text-center text-gray-500">No users found.</TableCell></TableRow>
                ) : users.map((u) => {
                  const isSelected = selectedIds.has(u.id);
                  const isPanelOpenForThis = selectedUser?.id === u.id;

                  return (
                    <TableRow 
                      key={u.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedUser(u)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border border-gray-200 bg-white shadow-sm">
                            {u.profile?.avatarUrl && <AvatarImage src={u.profile.avatarUrl} alt={userName(u)} className="object-cover" />}
                            <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold">
                              {userName(u).substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-sm text-gray-900 leading-tight truncate">{userName(u)}</span>
                            <span className="text-xs text-gray-500 truncate">{u.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${roleCls(u.role)}`}>
                          {u.role}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(u.status)}`}>
                          {u.status}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-gray-700">
                        {u.phone || '--'}
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-gray-700">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" tooltip="User actions menu" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedUser(u)}>View Details</DropdownMenuItem>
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
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {usersLoading ? (
              <CardSkeleton />
            ) : users.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No users found.</div>
            ) : users.map((u) => {
              const isSelected = selectedIds.has(u.id);
              const isPanelOpenForThis = selectedUser?.id === u.id;
              
              return (
                <div 
                  key={u.id} 
                  onClick={() => setSelectedUser(u)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border border-gray-200 bg-white shadow-sm">
                          {u.profile?.avatarUrl && <AvatarImage src={u.profile.avatarUrl} alt={userName(u)} className="object-cover" />}
                          <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold">
                            {userName(u).substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate max-w-[150px]">{userName(u)}</span>
                          <span className="text-xs text-gray-500 truncate max-w-[150px]">{u.email}</span>
                        </div>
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
                          <DropdownMenuItem onClick={() => setSelectedUser(u)}>View Details</DropdownMenuItem>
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
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pl-9 mt-1">
                    {u.phone && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 col-span-2">
                        <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="font-medium truncate">{u.phone}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-9">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${roleCls(u.role)}`}>{u.role}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(u.status)}`}>{u.status}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {usersTotal === 0 ? 0 : (userPage - 1) * pageSize + 1} to {Math.min(userPage * pageSize, usersTotal)} of {usersTotal} users
            </span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={userPage === 1} onClick={() => setUserPage(p => p - 1)}>&lt;</Button>
              {Array.from({ length: Math.min(5, Math.ceil(usersTotal / pageSize)) }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button 
                    key={pageNum}
                    variant={userPage === pageNum ? "default" : "outline"}
                    size="sm" 
                    className={`h-8 w-8 p-0 ${userPage === pageNum ? 'bg-[#004733] text-white hover:bg-[#003324] border-none' : 'text-gray-600'}`}
                    onClick={() => setUserPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={userPage * pageSize >= usersTotal} onClick={() => setUserPage(p => p + 1)}>&gt;</Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rows</span>
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setUserPage(1); }}>
                <SelectTrigger className="h-8 w-16 text-xs bg-white"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="15">15</SelectItem><SelectItem value="30">30</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar: User Overview ─── */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/20 z-40 md:hidden" onClick={() => setSelectedUser(null)} />
        )}
        <div 
          className={`fixed inset-y-0 right-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-50 ${
            selectedUser ? 'translate-x-0 shadow-2xl' : 'translate-x-full'
          }`}
        >
          {selectedUser && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">User Overview</h3>
                <button onClick={() => setSelectedUser(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Main Info */}
                <div className="flex flex-col items-center justify-center text-center pb-2">
                  <Avatar className="h-20 w-20 border-2 border-white shadow-md mb-3">
                    {selectedUser.profile?.avatarUrl && <AvatarImage src={selectedUser.profile.avatarUrl} alt={userName(selectedUser)} className="object-cover" />}
                    <AvatarFallback className="bg-blue-50 text-blue-700 text-2xl font-bold">
                      {userName(selectedUser).substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold text-gray-900 leading-tight mb-1">
                    {userName(selectedUser)}
                  </h2>
                  <p className="text-sm text-gray-500 mb-3">{selectedUser.email}</p>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${roleCls(selectedUser.role)}`}>
                      {selectedUser.role}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${statusCls(selectedUser.status)}`}>
                      {selectedUser.status}
                    </span>
                  </div>
                </div>

                {/* Details List */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-900">Contact Details</div>
                  {[
                    { icon: Mail, label: 'Email', value: selectedUser.email },
                    { icon: Phone, label: 'Phone', value: selectedUser.phone || 'N/A' },
                    { icon: Calendar, label: 'Joined On', value: new Date(selectedUser.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-1 text-sm pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                        <item.icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </div>
                      <span className="font-medium text-gray-900 break-all ml-5">{item.value}</span>
                    </div>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">Quick Actions</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => handleEditUser(selectedUser)} className="flex items-center justify-center gap-2 p-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-all text-blue-700 font-medium text-xs">
                      <Edit className="h-3.5 w-3.5" /> Edit Info
                    </button>
                    <button onClick={() => handleMessageUser(selectedUser)} className="flex items-center justify-center gap-2 p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-all text-gray-700 font-medium text-xs">
                      <MessageSquare className="h-3.5 w-3.5" /> Message
                    </button>
                    {selectedUser.status === 'active' ? (
                      <button onClick={() => quickUpdateUser(selectedUser.id, { status: 'suspended' })} className="flex items-center justify-center gap-2 p-2 rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-all font-medium text-xs">
                        <Ban className="h-3.5 w-3.5" /> Suspend
                      </button>
                    ) : (
                      <button onClick={() => quickUpdateUser(selectedUser.id, { status: 'active' })} className="flex items-center justify-center gap-2 p-2 rounded-lg border border-green-200 bg-green-50 text-green-700 hover:bg-green-100 transition-all font-medium text-xs">
                        <UserCheck className="h-3.5 w-3.5" /> Reactivate
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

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

      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User Info</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">First Name</label>
                <input 
                  type="text" 
                  value={editData.firstName || ''} 
                  onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                  className="w-full p-2.5 border rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Last Name</label>
                <input 
                  type="text" 
                  value={editData.lastName || ''} 
                  onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                  className="w-full p-2.5 border rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <input 
                type="email" 
                value={editData.email || ''} 
                onChange={(e) => setEditData({...editData, email: e.target.value})}
                className="w-full p-2.5 border rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Phone</label>
              <input 
                type="text" 
                value={editData.phone || ''} 
                onChange={(e) => setEditData({...editData, phone: e.target.value})}
                className="w-full p-2.5 border rounded-lg text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Role</label>
                <Select value={editData.role || 'user'} onValueChange={(v) => setEditData({...editData, role: v})}>
                  <SelectTrigger className="w-full border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map(r => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Status</label>
                <Select value={editData.status || 'active'} onValueChange={(v) => setEditData({...editData, status: v})}>
                  <SelectTrigger className="w-full border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
