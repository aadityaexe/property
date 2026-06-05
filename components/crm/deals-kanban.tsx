"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { StaggerChildren } from "@/components/animated"
import { UserCircle, Calendar, ArrowRight, Target, Zap, Clock, CheckCircle2 } from "lucide-react"

const stageColors: Record<string, string> = {
  prospect: "bg-blue-100 text-blue-700 border-blue-300",
  qualification: "bg-purple-100 text-purple-700 border-purple-300",
  proposal: "bg-indigo-100 text-indigo-700 border-indigo-300",
  negotiation: "bg-yellow-100 text-yellow-700 border-yellow-300",
  closing: "bg-orange-100 text-orange-700 border-orange-300",
  won: "bg-green-100 text-green-700 border-green-300",
  lost: "bg-red-100 text-red-700 border-red-300",
}

interface DealsKanbanProps {
  deals: any[]
}

export function DealsKanban({ deals }: DealsKanbanProps) {
  const columns = [
    { id: 'lead', title: 'Lead', icon: Target, color: 'text-blue-500', bg: 'bg-blue-500/10', stages: ['prospect', 'qualification'] },
    { id: 'active', title: 'Active', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/10', stages: ['proposal', 'negotiation'] },
    { id: 'closing', title: 'Closing', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10', stages: ['closing'] },
    { id: 'closed', title: 'Closed', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10', stages: ['won', 'lost'] },
  ]

  return (
    <div className="flex gap-4 overflow-x-auto pb-6 snap-x">
      {columns.map((column) => {
        const columnDeals = deals.filter(d => column.stages.includes(d.stage))
        const ColumnIcon = column.icon
        
        return (
          <div key={column.id} className="flex flex-col gap-3 min-w-[300px] max-w-[320px] snap-center">
            {/* Column Header */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/40 border border-border shadow-sm">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-md ${column.bg}`}>
                  <ColumnIcon className={`h-4 w-4 ${column.color}`} />
                </div>
                <h3 className="font-semibold text-sm text-foreground">{column.title}</h3>
              </div>
              <Badge variant="secondary" className="font-mono">{columnDeals.length}</Badge>
            </div>

            {/* Column Cards */}
            <StaggerChildren className="flex flex-col gap-3" variant="fade-up" staggerMs={50}>
              {columnDeals.map((deal) => (
                <Card key={deal.id} className="group cursor-pointer border-0 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden relative">
                  <div className={`absolute top-0 left-0 w-1 h-full opacity-50 ${stageColors[deal.stage]?.split(' ')[0]}`} />
                  <CardContent className="p-4 pl-5 flex flex-col gap-3">
                    <div>
                      <h4 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">{deal.title}</h4>
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted-foreground">
                        <UserCircle className="h-3.5 w-3.5 opacity-70" />
                        <span className="truncate">{deal.contact?.name ?? "No contact"}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className={`text-[10px] capitalize px-1.5 py-0 h-5 font-medium ${stageColors[deal.stage] ?? ""}`}>
                        {deal.stage}
                      </Badge>
                      <p className="font-bold text-sm text-foreground tracking-tight">₹{(deal.value ?? 0).toLocaleString('en-IN')}</p>
                    </div>
                    
                    <Link href={`/dashboard/crm/deals/${deal.id}`} className="mt-1">
                      <Button variant="ghost" size="sm" className="w-full text-xs h-8 bg-secondary/50 hover:bg-primary hover:text-primary-foreground group-hover:bg-primary/10 transition-colors">
                        View Details <ArrowRight className="h-3 w-3 ml-1.5" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </StaggerChildren>
            
            {/* Empty State */}
            {columnDeals.length === 0 && (
              <div className="h-28 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-xl text-xs text-muted-foreground bg-secondary/10">
                <div className={`p-2 rounded-full mb-2 opacity-50 ${column.bg}`}>
                  <ColumnIcon className={`h-4 w-4 ${column.color}`} />
                </div>
                <span>No deals here</span>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

