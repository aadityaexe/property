"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { CheckCircle2, Clock, MapPin, FileCheck, ShieldCheck, Check } from 'lucide-react'

type TimelineEvent = {
  status: string
  date: string
  label: string
  isCompleted: boolean
  isCurrent: boolean
}

export function VerificationTimeline({ progress, timelineLogs }: { progress: number, timelineLogs?: any[] }) {
  
  const steps = [
    { id: 'SUBMITTED', label: 'Information Submitted', icon: MapPin },
    { id: 'DOCUMENT_VERIFIED', label: 'Document Verification', icon: FileCheck },
    { id: 'SURVEY_COMPLETED', label: 'Ground Survey', icon: Clock },
    { id: 'STATE_APPROVED', label: 'State Verification', icon: ShieldCheck },
    { id: 'PUBLISHED', label: 'Admin Approval & Published', icon: CheckCircle2 }
  ]

  const getStepStatus = (index: number) => {
    const threshold = (index + 1) * 20;
    if (progress >= threshold) return 'completed'
    if (progress > (index * 20) && progress < threshold) return 'current'
    return 'pending'
  }

  return (
    <Card className="shadow-sm border-0">
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold">Verification Progress</CardTitle>
          <div className="relative w-16 h-16">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-muted/20"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="text-emerald-500"
                strokeDasharray={`${progress}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-foreground">{progress}%</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="relative space-y-6">
          {/* Vertical Line */}
          <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-muted/50 z-0" />
          
          {steps.map((step, index) => {
            const status = getStepStatus(index)
            const Icon = step.icon
            
            return (
              <div key={step.id} className="relative z-10 flex items-start gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                  status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-white' :
                  status === 'current' ? 'bg-background border-primary text-primary' :
                  'bg-background border-muted text-muted-foreground'
                }`}>
                  {status === 'completed' ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                
                <div className="pt-1.5 flex-1">
                  <div className="flex items-center justify-between">
                    <p className={`text-sm font-semibold ${status === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {step.label}
                    </p>
                    {status === 'completed' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>
                  {status === 'current' && (
                    <p className="text-xs text-primary mt-1 font-medium">In Progress...</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
