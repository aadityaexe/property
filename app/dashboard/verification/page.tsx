"use client"

import { useEffect, useState } from "react"
import { ShieldCheck, Upload, FileCheck, AlertTriangle, CheckCircle, Clock, User, Award, X } from "lucide-react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

const navItems = [
  { label: "KYC Details", href: "/dashboard/verification", icon: User },
  { label: "Documents", href: "/dashboard/verification", icon: FileCheck },
  { label: "Background Check", href: "/dashboard/verification", icon: ShieldCheck },
  { label: "Certificates", href: "/dashboard/verification", icon: Award },
]

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

async function apiFetch(url: string) {
  const token = getToken()
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  return res.json()
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "verified": return "bg-green-100 text-green-700 border-green-300"
    case "pending": return "bg-yellow-100 text-yellow-700 border-yellow-300"
    case "rejected": return "bg-red-100 text-red-700 border-red-300"
    default: return "bg-gray-100 text-gray-700 border-gray-300"
  }
}

export default function VerificationPage() {
  const [data, setData] = useState<{ documents: any[]; stats: { total: number; verified: number; pending: number; rejected: number; progress: number } } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch("/api/v1/verification").then((res) => {
      if (res.success) setData(res.data)
      setLoading(false)
    })
  }, [])

  const stats = data?.stats ?? { total: 0, verified: 0, pending: 0, rejected: 0, progress: 0 }
  const documents = data?.documents ?? []

  return (
    <DashboardShell navItems={navItems} title="Identity & Document Verification" description="Complete your verification to unlock features">
      <Card className="mb-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Overall Verification Status</span>
            {loading ? <Skeleton className="h-6 w-14" /> : <Badge className="bg-primary text-primary-foreground">{stats.progress}%</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? <Skeleton className="h-3 w-full" /> : <Progress value={stats.progress} className="h-3" />}
          <div className="grid gap-4 md:grid-cols-4">
            {[
              { label: "Total", value: stats.total, icon: FileCheck },
              { label: "Verified", value: stats.verified, icon: CheckCircle },
              { label: "Pending", value: stats.pending, icon: Clock },
              { label: "Rejected", value: stats.rejected, icon: X },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2 rounded-lg border border-border p-3">
                <item.icon className="h-5 w-5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">{item.label}</p>
                {loading ? <Skeleton className="h-5 w-8" /> : <p className="text-lg font-bold">{item.value}</p>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="documents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-4">
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
          ) : documents.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center space-y-4">
                <p className="text-muted-foreground">No verification documents uploaded yet.</p>
                <Button className="gap-2"><Upload className="h-4 w-4" /> Upload Document</Button>
              </CardContent>
            </Card>
          ) : (
            documents.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{doc.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 capitalize">
                        {doc.type?.replace(/_/g, " ")} · Uploaded: {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="outline" className={getStatusColor(doc.status)}>
                      {doc.status?.replace(/-/g, " ")}
                    </Badge>
                    {doc.url && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={doc.url} target="_blank" rel="noreferrer">View</a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
          <Button className="gap-2 mt-4"><Upload className="h-4 w-4" /> Upload New Document</Button>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  )
}
