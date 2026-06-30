import React from "react"
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react"

export interface PremiumStatCardProps {
  label: string
  value: React.ReactNode
  icon: LucideIcon
  colorClass: string // e.g. "bg-blue-500/10 text-blue-600"
  loading?: boolean
  trend?: {
    value: number
    isPositive: boolean
    label: string
  }
}

export function PremiumStatCard({ label, value, icon: Icon, colorClass, loading, trend }: PremiumStatCardProps) {
  // Extract just the text color from colorClass, e.g. "text-blue-600"
  const textColor = colorClass.split(' ').find(c => c.startsWith('text-')) || 'text-primary';
  const bgColor = colorClass.split(' ').find(c => c.startsWith('bg-')) || 'bg-primary/10';

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/60 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:bg-white/80">
      {/* Decorative blurred blob in the background */}
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full ${bgColor} blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-70`} />
      
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">{label}</p>
          {loading ? (
            <div className="mt-1.5 h-8 w-24 rounded-lg bg-muted/60 animate-pulse" />
          ) : (
            <div className="mt-1 flex items-end gap-2 flex-wrap">
              <p className="text-2xl font-black tracking-tight text-slate-800 drop-shadow-sm">{value}</p>
              {trend && (
                <div className="flex items-center mb-1">
                  <span className={`flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded ${trend.isPositive ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100'}`}>
                    {trend.isPositive ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                    {trend.isPositive ? '+' : '-'}{trend.value}%
                  </span>
                  <span className="text-[10px] text-muted-foreground ml-1">{trend.label}</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Floating icon */}
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${bgColor} ${textColor} border border-white/60 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}>
          <Icon className="h-5 w-5 drop-shadow-sm" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  )
}
