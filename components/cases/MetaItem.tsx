import React from "react"

interface MetaItemProps {
  label: string
  value: React.ReactNode
}

export function MetaItem({ label, value }: MetaItemProps) {
  return (
    <div>
      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
      <div className="text-sm font-medium text-foreground mt-0.5">{value}</div>
    </div>
  )
}
