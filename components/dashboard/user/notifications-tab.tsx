import { Bell } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StaggerChildren } from "@/components/animated"
import { EmptyState } from "./shared"

interface NotificationsTabProps {
  loading: boolean
  notifications: any[]
  handleMarkNotificationRead: (id: string) => void
}

export function NotificationsTab({ loading, notifications, handleMarkNotificationRead }: NotificationsTabProps) {
  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <Card className="border-border/40 shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
        <CardHeader className="border-b border-border/50 px-6 py-4 bg-background/50">
          <CardTitle className="text-base font-bold tracking-tight flex items-center gap-2">
            System Notifications
            {notifications.some(n => !n.read) && (
              <Badge className="bg-primary/10 text-primary border-0 rounded-full px-2 py-0.5 text-xs">
                {notifications.filter(n => !n.read).length} New
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        
        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications yet"
            description="You're all caught up! Important updates will appear here." />
        ) : (
          <StaggerChildren className="divide-y divide-border/40" variant="fade-down" staggerMs={30}>
            {notifications.map((n) => (
              <div key={n.id} className={`group flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-6 hover:bg-secondary/20 transition-colors bg-background ${!n.read ? "bg-primary/[0.02]" : ""}`}>
                <div className="flex gap-4 min-w-0">
                  <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-sm transition-transform duration-300 group-hover:scale-110 ${!n.read ? "bg-primary/10 text-primary border-primary/20 animate-pulse-slow" : "bg-secondary text-muted-foreground border-border/50"}`}>
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold leading-snug text-foreground flex items-center gap-2">
                      {n.title}
                      {!n.read && <Badge variant="secondary" className="bg-primary text-primary-foreground text-[9px] font-black uppercase tracking-widest h-4 px-1.5 rounded-sm">New</Badge>}
                    </h4>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{n.message}</p>
                    <time className="mt-2 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                      {new Date(n.createdAt).toLocaleString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                        hour: "2-digit", minute: "2-digit"
                      })}
                    </time>
                  </div>
                </div>
                {!n.read && (
                  <Button size="sm" variant="outline" className="sm:ml-auto h-8 text-xs font-semibold text-primary border-primary/20 hover:bg-primary/10 rounded-lg shadow-sm"
                    onClick={() => handleMarkNotificationRead(n.id)}>
                    Mark as Read
                  </Button>
                )}
              </div>
            ))}
          </StaggerChildren>
        )}
      </Card>
    </div>
  )
}
