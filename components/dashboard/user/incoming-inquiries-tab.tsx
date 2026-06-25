import { Users, UserCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "./shared"

interface IncomingInquiriesTabProps {
  loading: boolean
  incomingInqs: any[]
  pendingInquiries: number
  interestedCounts: Record<string, number>
}

export function IncomingInquiriesTab({ loading, incomingInqs, pendingInquiries, interestedCounts }: IncomingInquiriesTabProps) {
  // Group inquiries by property
  const groupedInquiries = incomingInqs.reduce((acc, inq) => {
    const propId = inq.propertyId;
    if (!acc[propId]) acc[propId] = { property: inq.property, inquiries: [] };
    acc[propId].inquiries.push(inq);
    return acc;
  }, {} as Record<string, { property: any, inquiries: any[] }>)

  return (
    <div className="animate-fade-in">
      <Card className="border-border/40 shadow-sm bg-card/50 backdrop-blur-sm">
        <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border/50 px-6 py-4 bg-background/50">
          <CardTitle className="text-base font-bold tracking-tight">Interested People</CardTitle>
          {pendingInquiries > 0 && (
            <Badge className="border-0 bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 px-3 py-1 text-xs font-bold rounded-full">
              {pendingInquiries} new
            </Badge>
          )}
        </CardHeader>
        
        {loading ? (
          <div className="grid lg:grid-cols-2 gap-6 p-6">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
          </div>
        ) : incomingInqs.length === 0 ? (
          <EmptyState icon={Users} title="No interested people yet"
            description="When buyers enquire about your listings, they'll appear here." />
        ) : (
          <div className="p-6 grid gap-6 lg:grid-cols-2">
            {Object.entries(groupedInquiries).map(([propId, data]: [string, any]) => (
              <Card key={propId} className="overflow-hidden border border-border/60 shadow-sm transition-all hover:shadow-md bg-background group">
                {/* Header */}
                <div className="bg-secondary/30 px-5 py-4 border-b border-border/50 flex justify-between items-center transition-colors group-hover:bg-secondary/50">
                  <div className="min-w-0 pr-4">
                    <h4 className="font-bold text-sm truncate">{data.property?.title || "Unknown Property"}</h4>
                    <p className="text-xs font-medium text-muted-foreground mt-0.5 truncate">{data.property?.location || ""}</p>
                  </div>
                  <Badge variant="secondary" className="font-black bg-primary/10 text-primary hover:bg-primary/20 shrink-0">
                    {interestedCounts[propId] || data.inquiries.length} Interested
                  </Badge>
                </div>
                
                {/* List of People */}
                <div className="divide-y divide-border/40 max-h-[280px] overflow-y-auto">
                  {data.inquiries.map((inq: any) => {
                    const buyerName = inq.user ? `${inq.user.firstName ?? ""} ${inq.user.lastName ?? ""}`.trim() || "Interested Buyer" : "Interested Buyer";
                    return (
                      <div key={inq.id} className="flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 shadow-sm">
                            <UserCircle className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-foreground">{buyerName}</span>
                            <span className="text-xs font-medium text-muted-foreground">Inquired via platform</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70 whitespace-nowrap bg-secondary/50 px-2 py-1 rounded-md">
                          {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
