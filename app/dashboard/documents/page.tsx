"use client"

import { useEffect, useState } from "react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { FileText, Upload, Search, Eye, Trash2, Lock, Share2, Users } from "lucide-react"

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

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-700 border-green-300",
  pending: "bg-yellow-100 text-yellow-700 border-yellow-300",
  verified: "bg-blue-100 text-blue-700 border-blue-300",
  rejected: "bg-red-100 text-red-700 border-red-300",
  expired: "bg-gray-100 text-gray-700 border-gray-300",
}

export default function DocumentsDashboard() {
  const [documents, setDocuments] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  async function load() {
    setLoading(true)
    const res = await apiFetch("/api/v1/documents?pageSize=50")
    if (res.success) {
      setDocuments(res.data)
      setTotal(res.total ?? res.data.length)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = documents.filter((d) =>
    d.title?.toLowerCase().includes(search.toLowerCase()) ||
    d.type?.toLowerCase().includes(search.toLowerCase())
  )

  async function handleDelete(id: string) {
    if (!confirm("Delete this document?")) return
    await apiFetch(`/api/v1/documents/${id}`, { method: "DELETE" })
    load()
  }

  const stats = [
    { label: "Total Documents", value: total, icon: FileText, color: "text-blue-600" },
    { label: "Verified", value: documents.filter((d) => d.status === "verified").length, icon: Share2, color: "text-green-600" },
    { label: "Pending Review", value: documents.filter((d) => d.status === "pending").length, icon: Lock, color: "text-yellow-600" },
    { label: "Rejected", value: documents.filter((d) => d.status === "rejected").length, icon: Users, color: "text-red-600" },
  ]

  return (
    <DashboardShell title="Documents" description="Manage your uploaded documents">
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

      <div className="mb-4 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search documents..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No documents found.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2"><FileText className="h-4 w-4" /></div>
                  <div>
                    <p className="font-semibold text-foreground">{doc.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{doc.type?.replace(/_/g, " ")} · {new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={statusColors[doc.status] ?? "bg-gray-100 text-gray-700"}>
                    {doc.status}
                  </Badge>
                  {doc.url && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <a href={doc.url} target="_blank" rel="noreferrer"><Eye className="h-3 w-3" /></a>
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(doc.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  )
}
