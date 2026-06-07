'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Phone, Mail, User, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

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

export function ContactsTab() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/contacts`);
      if (res.ok) {
        const json = await res.json();
        setContacts(json.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadContacts(); }, [loadContacts]);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, phone or email..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="New">New</SelectItem>
            <SelectItem value="Contacted">Contacted</SelectItem>
            <SelectItem value="Resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={loadContacts} disabled={loading}>
          Refresh
        </Button>
      </div>

      <Card className="border-0 shadow-sm ring-1 ring-border/50">
        <CardContent className="p-0">
          {/* Mobile View - Cards */}
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="py-12 text-center text-muted-foreground">Loading contacts...</div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">No contact requests found.</div>
            ) : (
              filtered.map((contact) => (
                <div key={contact.id} className="p-4 space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2 font-medium">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{contact.name}</span>
                    </div>
                    <Badge variant="outline" className={
                      contact.status === 'New' ? "bg-blue-50 text-blue-700 border-blue-200 text-[10px]" :
                      contact.status === 'Contacted' ? "bg-amber-50 text-amber-700 border-amber-200 text-[10px]" :
                      "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]"
                    }>
                      {contact.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <Phone className="h-3.5 w-3.5" /> Phone
                      </div>
                      <a href={`tel:${contact.phone}`} className="hover:underline hover:text-primary font-medium text-xs">{contact.phone}</a>
                    </div>
                    {contact.email && (
                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <Mail className="h-3.5 w-3.5" /> Email
                        </div>
                        <a href={`mailto:${contact.email}`} className="hover:underline hover:text-primary font-medium text-xs truncate max-w-[120px] inline-block">{contact.email}</a>
                      </div>
                    )}
                  </div>
                  <div>
                    <Badge variant="secondary" className={`mb-2 text-[10px] ${contact.type === 'Callback' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                      {contact.type || 'Contact'}
                    </Badge>
                    <div className="text-xs text-muted-foreground bg-secondary/20 p-2 rounded-md">
                      {contact.message || <span className="italic opacity-50">No message provided</span>}
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex justify-end gap-2">
                      {contact.status === 'New' && (
                        <Button size="sm" variant="outline" className="h-7 text-xs border-amber-200 text-amber-700 hover:bg-amber-50" onClick={() => handleUpdateStatus(contact.id, 'Contacted')}>
                          Mark Contacted
                        </Button>
                      )}
                      {contact.status !== 'Resolved' && (
                        <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700" onClick={() => handleUpdateStatus(contact.id, 'Resolved')}>
                          <CheckCircle className="h-3 w-3 mr-1" /> Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop View - Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="w-[200px]">Client Details</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="min-w-[200px]">Message</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">Loading contacts...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">No contact requests found.</TableCell></TableRow>
                ) : (
                  filtered.map((contact) => (
                    <TableRow key={contact.id} className="group">
                      <TableCell>
                        <div className="flex items-center gap-2 font-medium">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {contact.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" />
                            <a href={`tel:${contact.phone}`} className="hover:underline hover:text-primary">{contact.phone}</a>
                          </div>
                          {contact.email && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Mail className="h-3.5 w-3.5" />
                              <a href={`mailto:${contact.email}`} className="hover:underline hover:text-primary">{contact.email}</a>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={contact.type === 'Callback' ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100' : 'bg-slate-100 text-slate-700 hover:bg-slate-100'}>
                          {contact.type || 'Contact'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm max-w-xs truncate text-muted-foreground" title={contact.message || 'No message'}>
                          {contact.message || <span className="italic opacity-50">No message provided</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          contact.status === 'New' ? "bg-blue-50 text-blue-700 border-blue-200" :
                          contact.status === 'Contacted' ? "bg-amber-50 text-amber-700 border-amber-200" :
                          "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }>
                          {contact.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {contact.status === 'New' && (
                            <Button size="sm" variant="outline" className="h-8 border-amber-200 text-amber-700 hover:bg-amber-50" onClick={() => handleUpdateStatus(contact.id, 'Contacted')}>
                              Mark Contacted
                            </Button>
                          )}
                          {contact.status !== 'Resolved' && (
                            <Button size="sm" className="h-8 bg-emerald-600 hover:bg-emerald-700" onClick={() => handleUpdateStatus(contact.id, 'Resolved')}>
                              <CheckCircle className="h-3.5 w-3.5 mr-1" /> Resolve
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
