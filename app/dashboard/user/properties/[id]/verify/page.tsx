"use client"

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard-shell'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { TrustScoreGauge } from '@/components/property/trust-score-gauge'
import { VerificationTimeline } from '@/components/property/verification-timeline'
import { RiskAssessment } from '@/components/property/risk-assessment'
import { ShieldCheck, MapPin, Loader2 } from 'lucide-react'

export default function PropertyVerificationPage() {
  const params = useParams()
  const router = useRouter()
  const propertyId = params.id as string
  
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [propertyId])

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/v1/properties/${propertyId}/analytics`)
      const json = await res.json()
      if (json.success) {
        setData(json.data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch(`/api/v1/properties/${propertyId}/verify`, { method: 'POST' })
      const json = await res.json()
      if (json.success) {
        toast.success("Property submitted for verification!")
        fetchData()
      } else {
        toast.error(json.error || "Failed to submit property")
      }
    } catch (err) {
      toast.error("An error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <DashboardShell title="Property Journey">
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Property Verification Journey">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Verification Journey</h1>
          <p className="text-sm text-muted-foreground mt-1">Every Property. Every Step. Every Check. Built on Trust.</p>
        </div>
        
        {data?.status === 'UNSUBMITTED' && (
          <Button onClick={handleSubmit} disabled={submitting} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
            Submit for Verification
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Gauges and Risk */}
        <div className="space-y-6">
          <TrustScoreGauge score={data?.trustScore || 0} />
          
          <RiskAssessment level={data?.riskLevel || 'HIGH'} />

          {/* Published Badge Status */}
          {data?.verifiedBadge && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 shadow-sm text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-emerald-700 dark:text-emerald-400">Verified & Published</p>
                <p className="text-xs text-muted-foreground">This property is live on the platform.</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Timeline */}
        <div className="lg:col-span-2">
          <VerificationTimeline progress={data?.progress || 0} timelineLogs={data?.timeline} />
        </div>
      </div>
    </DashboardShell>
  )
}
