import { Send, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { InquiryListSkeleton } from "@/components/dashboard/skeletons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState, StatusBadge, formatINR } from "./shared"

interface SentInquiriesTabProps {
  loading: boolean
  sentInquiries: any[]
}

export function SentInquiriesTab({ loading, sentInquiries }: SentInquiriesTabProps) {
  const router = useRouter()

  return (
    <div className="animate-fade-in">
      <Card className="border-border/40 shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
        <CardHeader className="border-b border-border/50 px-6 py-4 bg-background/50">
          <CardTitle className="text-base font-bold tracking-tight">Inquiries You've Sent</CardTitle>
        </CardHeader>
        
        {loading ? (
          <div className="p-6">
            <InquiryListSkeleton />
          </div>
        ) : sentInquiries.length === 0 ? (
          <EmptyState icon={Send} title="No inquiries sent yet"
            description="When you inquire about a property, it'll show up here."
            action={
              <Button size="sm" variant="outline" className="gap-2 h-10 px-4 rounded-xl shadow-sm hover:bg-secondary/50" onClick={() => router.push("/properties")}>
                Browse Properties <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            } 
          />
        ) : (
          <div className="overflow-x-auto">
            {/* Mobile View */}
            <div className="md:hidden flex flex-col divide-y divide-border/50">
              {sentInquiries.map((inq) => (
                <div key={inq.id} className="p-5 space-y-4 bg-background/50 hover:bg-secondary/20 transition-colors">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex flex-col min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{inq.property?.title ?? "—"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{inq.property?.location ?? "—"}</p>
                    </div>
                    <div className="shrink-0"><StatusBadge status={inq.status} /></div>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-border/40 pt-3">
                    <span className="font-black text-primary">{inq.property?.price ? formatINR(inq.property.price) : "—"}</span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Desktop View */}
            <Table className="hidden md:table">
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="min-w-[250px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Property</TableHead>
                  <TableHead className="min-w-[150px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Location</TableHead>
                  <TableHead className="min-w-[120px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Price</TableHead>
                  <TableHead className="min-w-[100px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Status</TableHead>
                  <TableHead className="min-w-[120px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4 text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sentInquiries.map((inq) => (
                  <TableRow key={inq.id} className="hover:bg-secondary/40 border-border/50 transition-colors">
                    <TableCell className="max-w-[250px] truncate font-bold text-sm">{inq.property?.title ?? "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground font-medium">{inq.property?.location ?? "—"}</TableCell>
                    <TableCell className="text-sm font-black text-primary">{inq.property?.price ? formatINR(inq.property.price) : "—"}</TableCell>
                    <TableCell><StatusBadge status={inq.status} /></TableCell>
                    <TableCell className="whitespace-nowrap text-xs font-medium text-muted-foreground text-right">
                      {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  )
}
