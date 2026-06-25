import { Bell, Calendar, Send, Inbox, Building2, FileText, Activity, MapPin } from "lucide-react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StaggerChildren } from "@/components/animated"
import { EmptyState, StatusBadge } from "./shared"

interface ActivityLogTabProps {
  loading: boolean
  activityFeed: any[]
}

export function ActivityLogTab({ loading, activityFeed }: ActivityLogTabProps) {
  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <Card className="border-border/40 shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
        <CardHeader className="border-b border-border/50 px-6 py-4 bg-background/50">
          <CardTitle className="text-base font-bold tracking-tight">Recent Activity</CardTitle>
        </CardHeader>
        
        {loading ? (
          <div className="space-y-6 p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2 pt-1">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : activityFeed.length === 0 ? (
          <EmptyState icon={Activity} title="No activity yet"
            description="Your actions — inquiries, tours, listings, and notifications — will appear here." />
        ) : (
          <StaggerChildren className="divide-y divide-border/40" variant="fade-right" staggerMs={40}>
            {activityFeed.map((item) => {
              const Icon = {
                notification:      Bell,
                tour_booking:      Calendar,
                inquiry_sent:      Send,
                inquiry_received:  Inbox,
                property_listed:   Building2,
                document:          FileText,
              }[item.type as string] ?? Activity

              const iconColor = {
                notification:      "bg-blue-500/10 text-blue-600 border-blue-500/20",
                tour_booking:      "bg-violet-500/10 text-violet-600 border-violet-500/20",
                inquiry_sent:      "bg-sky-500/10 text-sky-600 border-sky-500/20",
                inquiry_received:  "bg-orange-500/10 text-orange-600 border-orange-500/20",
                property_listed:   "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                document:          "bg-amber-500/10 text-amber-600 border-amber-500/20",
              }[item.type as string] ?? "bg-secondary text-muted-foreground border-border/50"

              return (
                <div key={item.id} className="group flex items-start gap-4 px-6 py-5 hover:bg-secondary/20 transition-colors bg-background">
                  {/* Timeline dot + icon */}
                  <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-sm transition-transform duration-300 group-hover:scale-110 ${iconColor}`}>
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <p className="text-sm font-bold leading-snug text-foreground">{item.title}</p>
                      {item.status && <StatusBadge status={item.status} />}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">{item.description}</p>
                    
                    {item.meta && (
                      <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground/80 bg-secondary/50 inline-flex px-2 py-0.5 rounded-md">
                        <MapPin className="h-3 w-3 shrink-0" />{item.meta}
                      </p>
                    )}
                  </div>

                  {/* Time */}
                  <time className="mt-0.5 shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 whitespace-nowrap bg-secondary/50 px-2 py-1 rounded-md">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </time>
                </div>
              )
            })}
          </StaggerChildren>
        )}
      </Card>
    </div>
  )
}
