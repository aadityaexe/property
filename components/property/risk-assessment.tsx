"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react'

export function RiskAssessment({ level }: { level: 'LOW' | 'MEDIUM' | 'HIGH' }) {
  
  const getRiskConfig = () => {
    switch (level) {
      case 'LOW':
        return {
          icon: ShieldCheck,
          color: 'text-emerald-500',
          bg: 'bg-emerald-500/10',
          label: 'LOW RISK',
          desc: 'No major risk identified. Property is safe for transaction.',
          barWidth: 'w-[10%]',
          barColor: 'bg-emerald-500'
        }
      case 'MEDIUM':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-500',
          bg: 'bg-yellow-500/10',
          label: 'MEDIUM RISK',
          desc: 'Some missing documents or pending verifications.',
          barWidth: 'w-[50%]',
          barColor: 'bg-yellow-500'
        }
      case 'HIGH':
        return {
          icon: ShieldAlert,
          color: 'text-red-500',
          bg: 'bg-red-500/10',
          label: 'HIGH RISK',
          desc: 'Critical verification failures. Proceed with extreme caution.',
          barWidth: 'w-[90%]',
          barColor: 'bg-red-500'
        }
    }
  }

  const config = getRiskConfig()
  const Icon = config.icon

  return (
    <Card className="shadow-sm border-0">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className={`mt-1 w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${config.bg}`}>
            <Icon className={`w-6 h-6 ${config.color}`} />
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="text-sm font-bold tracking-wide uppercase text-muted-foreground">Risk Assessment</h3>
            <p className={`font-bold ${config.color}`}>{config.label}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {config.desc}
            </p>
          </div>
        </div>

        {/* Gradient Risk Bar */}
        <div className="mt-6 relative w-full h-2 rounded-full bg-gradient-to-r from-emerald-500 via-yellow-500 to-red-500 overflow-hidden">
          {/* We use a white/black cover mask trick to show where we are on the scale, but standard design is a pointer. Let's use a pointer triangle instead. */}
        </div>
        
        {/* Real Pointer */}
        <div className="relative w-full h-3 mt-1">
          <div className={`absolute top-0 -ml-1.5 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent border-b-foreground transition-all duration-500`} style={{ left: level === 'LOW' ? '10%' : level === 'MEDIUM' ? '50%' : '90%' }} />
        </div>
      </CardContent>
    </Card>
  )
}
