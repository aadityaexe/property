"use client"

import React, { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, CheckCircle2, AlertCircle, Info, AlertTriangle, ExternalLink } from "lucide-react"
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
  const router = useRouter()

  useEffect(() => {
    if (!user?.id) return;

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
        const token = typeof window !== 'undefined' 
          ? (localStorage.getItem('token') || localStorage.getItem('authToken')) 
          : null;

        const res = await fetch('/api/v1/user-alerts', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }).catch(() => null);

        if (res && res.ok) {
          const json = await res.json().catch(() => null);
          if (json && json.success && Array.isArray(json.data)) {
            setNotifications(json.data);
            sessionStorage.setItem(cacheKey, JSON.stringify(json.data));
            sessionStorage.setItem(cacheTimeKey, Date.now().toString());
          }
        }
      } catch (err) {
        // Silently catch network failures during server restart or offline states
      }
    }

    fetchNotifications();
    
    // Poll every 60 seconds safely
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      const token = typeof window !== 'undefined' 
        ? (localStorage.getItem('token') || localStorage.getItem('authToken')) 
        : null;

      const res = await fetch('/api/v1/user-alerts', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ id, read: true })
      }).catch(() => null);

      if (res && res.ok) {
        const json = await res.json().catch(() => null);
        if (json && json.success) {
          const updated = notifications.map((n) => n.id === id ? { ...n, isRead: true } : n);
          setNotifications(updated);
          if (user) {
            sessionStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
          }
        }
      }
    } catch (e) {
      // Silently handle error
    }
  }, [notifications, user]);

  const markAllAsRead = useCallback(async () => {
    try {
      const token = typeof window !== 'undefined' 
        ? (localStorage.getItem('token') || localStorage.getItem('authToken')) 
        : null;

      const res = await fetch('/api/v1/user-alerts', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ id: 'all', read: true })
      }).catch(() => null);

      if (res && res.ok) {
        const json = await res.json().catch(() => null);
        if (json && json.success) {
          const updated = notifications.map((n) => ({ ...n, isRead: true }));
          setNotifications(updated);
          if (user) {
            sessionStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
          }
        }
      }
    } catch (e) {
      // Silently handle error
    }
  }, [notifications, user]);

  const handleNotificationClick = (notification: any) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    if (notification.link) {
      router.push(notification.link);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />;
      case 'error':
        return <AlertCircle className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />;
      case 'warning':
        return <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />;
      default:
        return <Info className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />;
    }
  };

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n) => !n.isRead).length : 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" tooltip="View notifications" className="relative h-9 w-9 rounded-full hover:bg-secondary">
          <Bell className="h-4 w-4 text-foreground" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-600"></span>
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 sm:w-80 p-2 space-y-1 z-[150]">
        <div className="flex items-center justify-between px-2 py-1.5 border-b border-border">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-foreground">Notifications</span>
            {unreadCount > 0 && (
              <span className="text-[10px] bg-primary/10 text-primary font-bold px-1.5 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                markAllAsRead();
              }}
              className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto space-y-1 pt-1">
          {notifications.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-8">
              <Bell className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" />
              No notifications yet
            </div>
          ) : (
            notifications.slice(0, 6).map((n) => (
              <DropdownMenuItem
                key={n.id}
                onSelect={(e) => {
                  e.preventDefault();
                  handleNotificationClick(n);
                }}
                className={`flex items-start gap-2.5 p-2.5 rounded-lg cursor-pointer transition-colors ${
                  !n.isRead ? "bg-primary/5 hover:bg-primary/10 border-l-2 border-primary" : "hover:bg-secondary/50"
                }`}
              >
                {getNotificationIcon(n.type)}
                <div className="flex-1 space-y-0.5 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs ${!n.isRead ? "font-bold text-foreground" : "font-semibold text-muted-foreground"} truncate`}>
                      {n.title}
                    </span>
                    {n.link && <ExternalLink className="w-3 h-3 text-muted-foreground opacity-60 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">{n.message}</p>
                  <span className="text-[9px] text-muted-foreground/60 block pt-0.5">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <div className="border-t border-border pt-1 mt-1">
            <DropdownMenuItem asChild>
              <Link
                href={user?.role === 'admin' ? '/dashboard/admin?tab=notifications' : '/dashboard/user?tab=notifications'}
                className="text-[11px] text-primary font-semibold text-center w-full flex justify-center py-1.5 hover:underline"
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
