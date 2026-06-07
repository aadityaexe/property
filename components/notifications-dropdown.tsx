"use client"

import React, { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface NotificationsDropdownProps {
  user: any
}

export function NotificationsDropdown({ user }: NotificationsDropdownProps) {
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    if (!user) return;

    const cacheKey = `notifications_${user.id}`;
    const cacheTimeKey = `notifications_time_${user.id}`;
    const cachedData = sessionStorage.getItem(cacheKey);
    const cachedTime = sessionStorage.getItem(cacheTimeKey);

    const now = Date.now();
    if (cachedData && cachedTime && now - parseInt(cachedTime, 10) < 30000) {
      try {
        setNotifications(JSON.parse(cachedData));
        return;
      } catch (e) {}
    }

    async function fetchNotifications() {
      try {
        const token = localStorage.getItem('token') || localStorage.getItem('authToken');
        const res = await fetch('/api/v1/notifications', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setNotifications(json.data);
            sessionStorage.setItem(cacheKey, JSON.stringify(json.data));
            sessionStorage.setItem(cacheTimeKey, now.toString());
          }
        }
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    }
    fetchNotifications();
    
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch('/api/v1/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ id, read: true })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const updated = notifications.map((n) => n.id === id ? { ...n, read: true } : n);
          setNotifications(updated);
          if (user) {
            sessionStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
          }
        }
      }
    } catch (e) {
      console.error('Failed to mark notification as read', e);
    }
  }, [notifications, user]);

  const markAllAsRead = useCallback(async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch('/api/v1/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ id: 'all', read: true })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const updated = notifications.map((n) => ({ ...n, isRead: true }));
          setNotifications(updated);
          if (user) {
            sessionStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
          }
        }
      }
    } catch (e) {
      console.error('Failed to mark all notifications as read', e);
    }
  }, [notifications, user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary"></span>
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 sm:w-80 p-2 space-y-1">
        <div className="flex items-center justify-between px-2 py-1.5 border-b border-border">
          <span className="text-xs font-semibold text-foreground">Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                markAllAsRead();
              }}
              className="text-[10px] text-primary hover:underline font-medium cursor-pointer"
            >
              Mark all as read
            </button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto space-y-1 pt-1">
          {notifications.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-6">No notifications</div>
          ) : (
            notifications.slice(0, 6).map((n) => (
              <DropdownMenuItem
                key={n.id}
                onSelect={(e) => {
                  e.preventDefault();
                  if (!n.isRead) markAsRead(n.id);
                }}
                className={`flex flex-col items-start gap-1 p-2.5 rounded-lg cursor-pointer transition-colors relative ${
                  !n.isRead ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-secondary/40"
                }`}
              >
                <div className="flex items-center gap-1.5 w-full">
                  {!n.isRead && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  )}
                  <span className={`text-xs ${!n.isRead ? "font-bold text-foreground" : "font-semibold text-muted-foreground"}`}>{n.title}</span>
                </div>
                <span className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed pl-3">{n.message}</span>
                <span className="text-[9px] text-muted-foreground/50 mt-1 pl-3">{new Date(n.createdAt).toLocaleDateString()}</span>
              </DropdownMenuItem>
            ))
          )}
        </div>
        {notifications.length > 0 && (
          <div className="border-t border-border pt-1 mt-1">
            <DropdownMenuItem asChild>
              <Link
                href={user?.role === 'admin' ? '/dashboard/admin?tab=notifications' : '/dashboard/user?tab=notifications'}
                className="text-[11px] text-primary font-medium text-center w-full flex justify-center py-1.5 hover:underline"
              >
                View all notifications →
              </Link>
            </DropdownMenuItem>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
