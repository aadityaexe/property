"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

const STAGES = ['prospect', 'qualification', 'proposal', 'negotiation', 'closing', 'won', 'lost']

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
    cache: "no-store"
  })
  return res.json()
}

export default function NewDealPage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [value, setValue] = useState("")
  const [stage, setStage] = useState("prospect")
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Deal title is required")
      return
    }

    setSaving(true)
    const res = await apiFetch('/api/v1/crm/deals', {
      method: 'POST',
      body: JSON.stringify({
        title,
        value: value ? Number(value) : 0,
        stage,
        notes
      })
    })

    if (res.success) {
      toast.success("Deal created successfully")
      router.push(`/dashboard/crm/deals/${res.data.id}`)
    } else {
      toast.error(res.message || "Failed to create deal")
      setSaving(false)
    }
  }

  return (
    <DashboardShell title="Create New Deal" description="Add a new deal to your pipeline">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/dashboard/crm?tab=deals">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-xl font-bold tracking-tight">New Deal</h1>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSave}>
          <Card className="shadow-sm border-primary/20">
            <CardHeader>
              <CardTitle>Deal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="space-y-2">
                <Label htmlFor="title">Deal Title *</Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="e.g. 3BHK Apartment Sale" 
                  required 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="value">Estimated Value (Rs.)</Label>
                  <Input 
                    id="value" 
                    type="number" 
                    value={value} 
                    onChange={(e) => setValue(e.target.value)} 
                    placeholder="e.g. 1500000" 
                  />
                </div>

                <div className="space-y-2">
                  <Label>Initial Stage</Label>
                  <Select value={stage} onValueChange={setStage}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STAGES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea 
                  id="notes" 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)} 
                  placeholder="Add any preliminary notes about this deal..." 
                  rows={4} 
                  className="resize-none"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={saving} className="gap-2">
                  <Save className="h-4 w-4" />
                  {saving ? "Creating..." : "Create Deal"}
                </Button>
              </div>

            </CardContent>
          </Card>
        </form>
      </div>
    </DashboardShell>
  )
}
