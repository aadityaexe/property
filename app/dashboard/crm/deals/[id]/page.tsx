"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, User, DollarSign, Calendar, Tag, FileText } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

async function apiFetch(url: string, options?: RequestInit) {
  const token = getToken()
  try {
    console.log("Fetching URL:", url)
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers ?? {}),
      },
      cache: "no-store"
    })
    
    console.log("Response status:", res.status)
    const text = await res.text()
    console.log("Response text:", text)
    
    if (!text) return {}
    return JSON.parse(text)
  } catch (error) {
    console.error("apiFetch error:", error)
    return { success: false, message: String(error) }
  }
}

const STAGES = [
  'New Lead', 'Contacted', 'Connected', 'Interested', 'Follow-Up',
  'Site Visit Scheduled', 'Site Visit Completed', 'Qualified',
  'Negotiation', 'Closed Won', 'Closed Lost'
]

export default function DealDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [deal, setDeal] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  const [stage, setStage] = useState("")
  const [value, setValue] = useState(0)
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      if (!params.id) return
      setLoading(true)
      const res = await apiFetch(`/api/v1/crm/deals/${params.id}`)
      if (res.success) {
        setDeal(res.data)
        setStage(res.data.stage)
        setValue(res.data.value || 0)
        setNotes(res.data.notes || "")
      } else {
        toast.error(res.message || "Failed to load deal")
        console.error("Deal load error:", res)
      }
      setLoading(false)
    }
    load()
  }, [params.id])

  const handleSave = async () => {
    setSaving(true)
    const res = await apiFetch(`/api/v1/crm/deals/${params.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ stage, value: Number(value), notes })
    })
    if (res.success) {
      toast.success("Deal updated successfully")
      setDeal(res.data)
    } else {
      toast.error(res.message || "Failed to update deal")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <DashboardShell title="Deal Details" description="Loading...">
        <Skeleton className="h-64 w-full rounded-xl" />
      </DashboardShell>
    )
  }

  if (!deal) {
    return (
      <DashboardShell title="Deal Not Found" description="The requested deal could not be found.">
        <Button onClick={() => router.push("/dashboard/crm")}>Back to CRM</Button>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title={deal.title} description="Deal details and pipeline status">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard/crm">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <Badge variant={stage === 'Closed Won' ? 'default' : stage === 'Closed Lost' ? 'destructive' : 'secondary'} className="capitalize bg-primary/10 text-primary border-primary/20">
          {stage}
        </Badge>
        <Badge variant="outline" className="text-muted-foreground">
          Rs. {value.toLocaleString()}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Deal Info */}
        <div className="md:col-span-1 space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Deal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Tag className="h-4 w-4 shrink-0" />
                <span className="font-medium text-foreground">{deal.title}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground text-sm">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 shrink-0" />
                  <span>Contact: {deal.contact?.name || 'Unassigned'}</span>
                </div>
                {deal.contactId && (
                  <Link href={`/dashboard/crm/contacts/${deal.contactId}`}>
                    <Button variant="outline" size="sm" className="h-7 text-xs">View Contact</Button>
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>Created: {new Date(deal.createdAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Pipeline Stage</Label>
                <Select value={stage} onValueChange={setStage}>
                  <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STAGES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Deal Value (Rs.)</Label>
                <Input 
                  type="number" 
                  value={value} 
                  onChange={(e) => setValue(Number(e.target.value))} 
                  className="bg-background"
                />
              </div>

              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Notes & Activity */}
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /> Deal Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add your notes about this deal here..."
                rows={8}
                className="resize-none"
              />
              <div className="flex justify-end">
                <Button variant="secondary" onClick={handleSave} disabled={saving}>
                  Save Notes
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Activity timeline for this deal will appear here.</p>
              {/* Similar timeline logic as the contact page can go here in future */}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  )
}
