'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bell, Send, Users } from 'lucide-react';
import { toast } from 'sonner';

interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
}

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

function userName(u: Pick<AdminUser, 'firstName' | 'lastName' | 'email'>): string {
  const full = `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim();
  return full || u.email;
}

export function NotificationsTab() {
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifUserId, setNotifUserId] = useState('all');
  const [notifSending, setNotifSending] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);

  useEffect(() => {
    // Load users for the recipient dropdown
    async function loadUsers() {
      try {
        const res = await apiFetch('/api/v1/admin/users?pageSize=100');
        if (res.ok) {
          const json = await res.json();
          setUsers(json.data || []);
        }
      } catch (err) {
        console.error('Failed to load users for notification dropdown', err);
      }
    }
    loadUsers();
  }, []);

  async function handleSendNotification(e: React.FormEvent) {
    e.preventDefault();
    setNotifSending(true);
    try {
      const res = await apiFetch('/api/v1/admin/notifications', {
        method: 'POST',
        body: JSON.stringify({
          title: notifTitle,
          message: notifMessage,
          userId: notifUserId === 'all' ? undefined : notifUserId,
          broadcast: notifUserId === 'all',
        }),
      });
      if (!res.ok) throw new Error('Failed to send');
      toast.success('Notification sent successfully!');
      setNotifTitle('');
      setNotifMessage('');
      setNotifUserId('all');
    } catch {
      toast.error('Failed to send notification');
    } finally {
      setNotifSending(false);
    }
  }

  return (
    <div className="flex h-full w-full max-w-full flex-col min-w-0 gap-6 p-1 pb-10">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Bell className="h-6 w-6 text-primary" /> Send Notification
          </h1>
          <p className="text-sm text-gray-500 mt-1">Send custom system notifications to users.</p>
        </div>
      </div>

      <div className="max-w-xl">
        <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden bg-white">
          <CardHeader className="p-4 pb-2 border-b border-gray-50 bg-gray-50/50">
            <CardTitle className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Send className="h-4 w-4 text-[#005c42]" /> Compose Notification
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSendNotification} className="space-y-5">

              {/* Recipient */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="notif-user" className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-gray-400" /> Target Recipient
                </Label>
                <Select value={notifUserId} onValueChange={setNotifUserId}>
                  <SelectTrigger id="notif-user" className="h-10 border-gray-200 bg-white shadow-sm rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users (Broadcast)</SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {userName(u)} ({u.role} - {u.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Title */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="notif-title" className="text-sm font-semibold text-gray-700">Notification Title</Label>
                <Input
                  id="notif-title"
                  placeholder="e.g. Scheduled Maintenance Notice"
                  className="h-10 border-gray-200 bg-white shadow-sm rounded-xl focus-visible:ring-[#005c42]"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  required
                />
              </div>

              {/* Message */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="notif-message" className="text-sm font-semibold text-gray-700">Notification Message</Label>
                <Textarea
                  id="notif-message"
                  placeholder="Provide details about this notification..."
                  className="border-gray-200 bg-white shadow-sm rounded-xl focus-visible:ring-[#005c42] resize-none"
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  required
                  rows={4}
                />
              </div>

              <Button
                type="submit"
                disabled={notifSending}
                className="w-full h-11 bg-[#005c42] hover:bg-[#004733] text-white shadow-md font-semibold rounded-xl text-sm"
              >
                {notifSending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send className="h-4 w-4" /> Send Notification
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
