"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Landmark, FileText, CreditCard, Clock, CheckCircle, Upload, ArrowRight, RefreshCw, AlertCircle } from "lucide-react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { formatINR } from "@/lib/utils"
import { toast } from "sonner"

// navItems removed — DashboardShell auto-generates for government role


function GovernmentDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")

  const [activeTab, setActiveTab] = useState("services")
  const [govtServices, setGovtServices] = useState<any[]>([])
  const [applications, setApplications] = useState<any[]>([])
  const [appsLoading, setAppsLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [applyingService, setApplyingService] = useState<string | null>(null)
  const [uploadingDoc, setUploadingDoc] = useState(false)

  // Application form state
  const [appForm, setAppForm] = useState({ propertyRef: "", notes: "" })
  const [appFormFile, setAppFormFile] = useState<File | null>(null)

  useEffect(() => {
    if (tabParam) {
      const valid = ["services", "applications", "documents"]
      if (valid.includes(tabParam)) setActiveTab(tabParam)
    }
  }, [tabParam])

  useEffect(() => {
    async function fetchGovtServices() {
      setLoading(true)
      try {
        const res = await fetch('/api/v1/govt-services')
        if (res.ok) {
          const json = await res.json()
          if (json.success) setGovtServices(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch govt services", err)
      } finally {
        setLoading(false)
      }
    }
    fetchGovtServices()
  }, [])

  // Fetch real applications
  async function fetchApplications() {
    setAppsLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/govt-services/applications', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      if (res.ok) {
        const json = await res.json()
        if (json.success) setApplications(json.data || [])
      }
    } catch (err) {
      console.error('Failed to fetch applications', err)
    } finally {
      setAppsLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'applications') {
      fetchApplications()
    }
  }, [activeTab])

  async function handleApplyService(e: React.FormEvent, serviceId: string, serviceName: string) {
    e.preventDefault()
    setApplyingService(serviceId)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/govt-services/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          govtServiceId: serviceId,
          propertyRef: appForm.propertyRef,
          notes: appForm.notes,
        })
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Application for ${serviceName} submitted successfully!`)
        setAppForm({ propertyRef: "", notes: "" })
        fetchApplications()
      } else {
        toast.error(json.message || 'Failed to submit application')
      }
    } catch (err) {
      toast.error('Failed to submit application')
    } finally {
      setApplyingService(null)
    }
  }

  function handleTabChange(value: string) {
    setActiveTab(value)
    router.push(`/dashboard/government?tab=${value}`, { scroll: false })
  }

  const isOverview = !tabParam

  const sectionTitles: Record<string, { label: string }> = {
    'services':     { label: 'Available Services' },
    'applications': { label: 'My Applications' },
    'documents':    { label: 'Documents' },
  }
  const currentSection = sectionTitles[activeTab]

  // Use real applications if loaded, else show empty state
  const displayApplications = applications.length > 0 ? applications : []


  return (
    <DashboardShell title="Government Services">
      {/* Stats — overview only */}
      {isOverview && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Active Applications", value: appsLoading ? '—' : applications.filter((a: any) => a.status !== 'completed' && a.status !== 'Completed').length, color: "bg-blue-500/10 text-blue-600" },
            { label: "Completed Services", value: appsLoading ? '—' : applications.filter((a: any) => a.status === 'completed' || a.status === 'Completed').length, color: "bg-green-500/10 text-green-600" },
            { label: "Total Fees Paid", value: appsLoading ? '—' : formatINR(applications.reduce((s: number, a: any) => s + (a.fee || a.govtService?.fee || 0), 0)), color: "bg-primary/10 text-primary" },
            { label: "Available Services", value: loading ? "—" : govtServices.length, color: "bg-violet-500/10 text-violet-600" },
          ].map((s) => (
            <Card key={s.label} className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
              <CardContent className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Section header — shown when on a specific tab */}
      {!isOverview && currentSection && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Landmark className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{currentSection.label}</h1>
            <p className="text-xs text-muted-foreground">Government Services › {currentSection.label}</p>
          </div>
          <div className="ml-auto">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => router.push('/dashboard/government')}>
              ← Overview
            </Button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">


        {/* Services Tab */}
        <TabsContent value="services">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-44 w-full rounded-xl" />)}
            </div>
          ) : govtServices.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center">
                <Landmark className="mx-auto h-10 w-10 text-muted-foreground/30 mb-3" />
                <p className="font-semibold text-foreground">No services available</p>
                <p className="text-sm text-muted-foreground mt-1">Government services will appear here once configured.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {govtServices.map((gs) => (
                <Card key={gs.id} className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md">
                  <CardContent className="flex flex-col gap-3 p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-foreground">{gs.name || gs.title}</h3>
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Landmark className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{gs.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-primary">{formatINR(gs.fee)}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" /> {gs.estimatedDays || gs.timeline} {gs.estimatedDays ? 'Days' : ''}
                      </span>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" className="gap-1 w-full">
                          Apply Now <ArrowRight className="h-3 w-3" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Apply for {gs.name || gs.title}</DialogTitle></DialogHeader>
                        <form className="flex flex-col gap-4" onSubmit={(e) => handleApplyService(e, gs.id, gs.name || gs.title)}>
                          <div className="flex flex-col gap-2">
                            <Label>Property / Land Reference *</Label>
                            <Input
                              placeholder="Enter property ID or address"
                              value={appForm.propertyRef}
                              onChange={(e) => setAppForm({ ...appForm, propertyRef: e.target.value })}
                              required
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <Label>Upload Required Documents</Label>
                            <Input type="file" multiple onChange={(e) => setAppFormFile(e.target.files?.[0] || null)} />
                          </div>
                          <div className="flex flex-col gap-2">
                            <Label>Additional Notes</Label>
                            <Input
                              placeholder="Any specific details..."
                              value={appForm.notes}
                              onChange={(e) => setAppForm({ ...appForm, notes: e.target.value })}
                            />
                          </div>
                          <div className="rounded-lg bg-secondary p-3">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Service Fee</span>
                              <span className="font-semibold text-foreground">{formatINR(gs.fee)}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm mt-1">
                              <span className="text-muted-foreground">Timeline</span>
                              <span className="text-foreground">{gs.estimatedDays || gs.timeline} {gs.estimatedDays ? 'Days' : ''}</span>
                            </div>
                          </div>
                          <Button type="submit" className="w-full" disabled={applyingService === gs.id}>
                            {applyingService === gs.id ? 'Submitting...' : 'Submit Application & Pay'}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications">
          {appsLoading ? (
            <div className="grid gap-4 lg:grid-cols-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-44 w-full rounded-xl" />)}
            </div>
          ) : applications.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center">
                <FileText className="mx-auto h-10 w-10 text-muted-foreground/30 mb-3" />
                <p className="font-semibold text-foreground">No applications yet</p>
                <p className="text-sm text-muted-foreground mt-1">Apply for a government service to see your applications here.</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => handleTabChange('services')}>Browse Services</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-3">
              {applications.map((app: any) => (
                <Card key={app.id} className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base">{app.govtService?.name || app.service || 'Application'}</CardTitle>
                    <Badge variant="secondary" className="font-mono text-xs">{app.id?.slice(0, 8)}</Badge>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant={app.status === 'completed' || app.status === 'Completed' ? 'default' : 'secondary'} className="gap-1">
                        {(app.status === 'completed' || app.status === 'Completed') ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {app.status}
                      </Badge>
                    </div>
                    {app.progress !== undefined && (
                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{app.progress}%</span>
                        </div>
                        <Progress value={app.progress} className="h-2" />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Submitted: {new Date(app.createdAt || app.submitted).toLocaleDateString('en-IN')}</span>
                      {(app.govtService?.fee || app.fee) && <span>Fee: {formatINR(app.govtService?.fee || app.fee)}</span>}
                    </div>
                    {(app.status === 'completed' || app.status === 'Completed') && (
                      <Button variant="outline" size="sm" className="mt-1">Download Document</Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>


        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card className="border-0 shadow-sm">
            <CardContent className="py-16 text-center">
              <Upload className="mx-auto h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="font-semibold text-foreground">No documents uploaded</p>
              <p className="text-sm text-muted-foreground mt-1">Upload documents required for your applications here.</p>
              <Button variant="outline" size="sm" className="mt-4 gap-1.5">
                <Upload className="h-3.5 w-3.5" /> Upload Document
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}

export default function GovernmentDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground font-medium">Loading Government Dashboard...</p>
        </div>
      </div>
    }>
      <GovernmentDashboardContent />
    </Suspense>
  )
}
