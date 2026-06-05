"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { FileText, Clock, CheckCircle, AlertCircle, Plus, TrendingUp } from "lucide-react"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

async function apiFetch(url: string, options?: RequestInit) {
  const token = getToken()
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  })
  return res.json()
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed": return "bg-green-100 text-green-700 border-green-300"
    case "processing": return "bg-blue-100 text-blue-700 border-blue-300"
    case "pending": return "bg-yellow-100 text-yellow-700 border-yellow-300"
    case "rejected": return "bg-red-100 text-red-700 border-red-300"
    default: return "bg-gray-100 text-gray-700 border-gray-300"
  }
}

const getStatusIcon = (status: string) => {
  if (status === "completed") return CheckCircle
  if (status === "processing") return Clock
  return AlertCircle
}

function GovtServicesPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const [activeTab, setActiveTab] = useState("requests")

  const [requests, setRequests] = useState<any[]>([])
  const [catalogue, setCatalogue] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedService, setSelectedService] = useState("")
  const [propertyAddress, setPropertyAddress] = useState("")

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam)
    }
  }, [tabParam])

  async function load() {
    setLoading(true)
    const [reqRes, catRes] = await Promise.all([
      apiFetch("/api/v1/govt-services"),
      apiFetch("/api/v1/govt-services?catalogue=true"),
    ])
    if (reqRes.success) setRequests(reqRes.data)
    if (catRes.success) setCatalogue(catRes.data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedService || !propertyAddress) return
    setSubmitting(true)
    const svc = catalogue.find((s) => s.id === selectedService)
    await apiFetch("/api/v1/govt-services", {
      method: "POST",
      body: JSON.stringify({
        serviceType: selectedService,
        serviceName: svc?.name,
        propertyAddress,
        fee: svc?.fee,
      }),
    })
    setSubmitting(false)
    setSelectedService("")
    setPropertyAddress("")
    load()
  }

  const stats = [
    { label: "Total Requests", value: requests.length, icon: FileText, color: "text-blue-600" },
    { label: "Completed", value: requests.filter((r) => r.status === "completed").length, icon: CheckCircle, color: "text-green-600" },
    { label: "In Progress", value: requests.filter((r) => r.status === "processing").length, icon: Clock, color: "text-orange-600" },
    { label: "Total Fees", value: `Rs.${requests.reduce((s, r) => s + (r.fee ?? 0), 0).toLocaleString()}`, icon: TrendingUp, color: "text-purple-600" },
  ]

  const grouped = catalogue.reduce((acc: Record<string, any[]>, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category].push(s)
    return acc
  }, {})

  return (
    <DashboardShell title="Government Services" description="Manage property registration, tax compliance, and government documentation">
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="rounded-lg bg-muted p-3"><Icon className={`h-5 w-5 ${s.color}`} /></div>
                <div>
                  {loading ? <Skeleton className="h-6 w-10" /> : <p className="text-2xl font-bold">{s.value}</p>}
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value)
        router.push(`/dashboard/govt-services?tab=${value}`, { scroll: false })
      }} className="space-y-4">

        <TabsContent value="requests" className="space-y-4">
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>
          ) : requests.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No service requests yet.</CardContent></Card>
          ) : (
            requests.map((r) => {
              const StatusIcon = getStatusIcon(r.status)
              return (
                <Card key={r.id}>
                  <CardContent className="p-4">
                    <div className="grid gap-4 md:grid-cols-4 md:items-center">
                      <div className="md:col-span-2">
                        <h3 className="font-semibold text-foreground">{r.serviceName}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{r.property?.title ?? r.propertyAddress ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">Submitted: {new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <Badge variant="outline" className={getStatusColor(r.status)}>
                          <StatusIcon className="mr-1 h-3 w-3" /> {r.status}
                        </Badge>
                        {r.progress !== undefined && r.progress !== null && (
                          <div className="mt-2">
                            <Progress value={r.progress} className="h-1.5" />
                            <p className="text-xs text-muted-foreground mt-1">{r.progress}% complete</p>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        {r.fee && <p className="font-semibold">Rs.{r.fee.toLocaleString()}</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          {Object.entries(grouped).map(([category, services]) => (
            <div key={category}>
              <h3 className="font-semibold text-foreground mb-3">{category}</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {(services as any[]).map((svc) => (
                  <Card key={svc.id}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="font-medium text-foreground">{svc.name}</p>
                        <p className="text-xs text-muted-foreground">{svc.estimatedDays} working days</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary">Rs.{svc.fee?.toLocaleString()}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="apply">
          <Card>
            <CardHeader><CardTitle>Apply for Government Service</CardTitle></CardHeader>
            <CardContent>
              <form className="space-y-4 max-w-md" onSubmit={handleSubmit}>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium">Select Service</label>
                  <Select value={selectedService} onValueChange={setSelectedService}>
                    <SelectTrigger><SelectValue placeholder="Choose a service..." /></SelectTrigger>
                    <SelectContent>
                      {catalogue.map((s) => (
                        <SelectItem key={s.id} value={s.id}>{s.name} - Rs.{s.fee?.toLocaleString()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium">Property Address</label>
                  <Input placeholder="Enter property address" value={propertyAddress} onChange={(e) => setPropertyAddress(e.target.value)} required />
                </div>
                <Button type="submit" className="gap-2" disabled={submitting || !selectedService}>
                  <Plus className="h-4 w-4" />{submitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}

export default function GovtServicesPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <GovtServicesPageContent />
    </Suspense>
  )
}
