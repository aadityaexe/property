import { Calendar, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState, StatusBadge } from "./shared"

interface TourBookingsTabProps {
  loading: boolean
  tours: any[]
}

export function TourBookingsTab({ loading, tours }: TourBookingsTabProps) {
  const router = useRouter()

  return (
    <div className="animate-fade-in">
      <Card className="border-border/40 shadow-sm overflow-hidden bg-card/50 backdrop-blur-sm">
        <CardHeader className="border-b border-border/50 px-6 py-4 bg-background/50">
          <CardTitle className="text-base font-bold tracking-tight">My Tour Bookings</CardTitle>
        </CardHeader>
        
        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
          </div>
        ) : tours.length === 0 ? (
          <EmptyState icon={Calendar} title="No tour bookings yet"
            description="Book a tour on any property details page to see it listed here."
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
              {tours.map((t) => (
                <div key={t.id} className="p-5 space-y-4 bg-background/50 hover:bg-secondary/20 transition-colors">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex flex-col min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{t.property?.title ?? "—"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{t.property?.location ?? "—"}</p>
                    </div>
                    <div className="shrink-0"><StatusBadge status={t.status} /></div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm bg-secondary/30 p-3 rounded-lg border border-border/40">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Date</p>
                      <p className="font-semibold text-xs text-foreground">{t.date}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Time</p>
                      <p className="font-semibold text-xs text-foreground">{t.time}</p>
                    </div>
                  </div>
                  
                  {t.notes && (
                    <div className="bg-secondary/10 p-3 rounded-lg border border-border/40">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Notes</p>
                      <p className="text-xs text-foreground leading-relaxed">{t.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Desktop View */}
            <Table className="hidden md:table">
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="min-w-[250px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Property</TableHead>
                  <TableHead className="min-w-[150px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Location</TableHead>
                  <TableHead className="min-w-[120px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Date</TableHead>
                  <TableHead className="min-w-[100px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Time</TableHead>
                  <TableHead className="min-w-[120px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Status</TableHead>
                  <TableHead className="min-w-[200px] font-semibold text-xs uppercase tracking-wider text-muted-foreground py-4">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tours.map((t) => (
                  <TableRow key={t.id} className="hover:bg-secondary/40 border-border/50 transition-colors">
                    <TableCell className="max-w-[250px] truncate font-bold text-sm">{t.property?.title ?? "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground font-medium">{t.property?.location ?? "—"}</TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">{t.date}</TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">{t.time}</TableCell>
                    <TableCell><StatusBadge status={t.status} /></TableCell>
                    <TableCell className="text-xs font-medium text-muted-foreground max-w-[200px] truncate">{t.notes || "—"}</TableCell>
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