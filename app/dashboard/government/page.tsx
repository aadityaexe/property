"use client"

import { useState, useEffect, Suspense, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { 
  ClipboardList, Clock, CheckCircle, FileCheck, Search, FileText, 
  MapPin, Phone, Mail, User as UserIcon, Calendar, Filter
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"

function GovernmentDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab") || "dashboard"

  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // View/Edit Modal State
  const [selectedReq, setSelectedReq] = useState<any>(null)
  const [editStatus, setEditStatus] = useState("")
  const [editNotes, setEditNotes] = useState("")
  const [saving, setSaving] = useState(false)
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  async function loadRequests() {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/government/requests', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      if (res.ok) {
        const json = await res.json()
        setRequests(json.data || [])
      }
    } catch (err) {
      toast.error('Failed to load assigned requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleUpdateStatus = async () => {
    if (!selectedReq) return;
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/government/requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ id: selectedReq.id, status: editStatus, notes: editNotes })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Request updated successfully');
        setSelectedReq(null);
        loadRequests();
      } else {
        toast.error(json.message || 'Failed to update request');
      }
    } catch (e) {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  // Derived data
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const matchesSearch = 
        req.serviceType.toLowerCase().includes(searchQuery.toLowerCase()) || 
        req.user?.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.user?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.property?.title?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [requests, searchQuery, statusFilter]);

  const kpis = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    inProgress: requests.filter(r => r.status === 'in_progress').length,
    actionRequired: requests.filter(r => r.status === 'action_required').length,
    completed: requests.filter(r => r.status === 'completed').length,
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed': return <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-0">Completed</Badge>;
      case 'in_progress': return <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-0">In Progress</Badge>;
      case 'action_required': return <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-100 border-0">Action Required</Badge>;
      case 'rejected': return <Badge className="bg-red-50 text-red-700 hover:bg-red-100 border-0">Rejected</Badge>;
      default: return <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-200 border-0">Pending</Badge>;
    }
  };

  const parseMetadata = (metaStr: string) => {
    try {
      return JSON.parse(metaStr);
    } catch(e) {
      return null;
    }
  }

  return (
    <DashboardShell title="Official Dashboard">
      <Tabs value={tabParam} onValueChange={(v) => router.push(`/dashboard/government?tab=${v}`)} className="space-y-4">
        
        <TabsList>
          <TabsTrigger value="dashboard">Overview</TabsTrigger>
          <TabsTrigger value="assigned-requests">Request Queue</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card className="border-0 shadow-sm bg-primary/5">
              <CardContent className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><ClipboardList className="w-3.5 h-3.5" /> Total Assigned</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                  {loading ? <Skeleton className="h-8 w-16 mt-1" /> : kpis.total}
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> Pending</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-600">
                  {loading ? <Skeleton className="h-8 w-16 mt-1" /> : kpis.pending}
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><FileCheck className="w-3.5 h-3.5" /> In Progress</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-blue-600">
                  {loading ? <Skeleton className="h-8 w-16 mt-1" /> : kpis.inProgress}
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm ring-1 ring-amber-500/20">
              <CardContent className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 flex items-center gap-2"><Search className="w-3.5 h-3.5" /> Action Required</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-amber-600">
                  {loading ? <Skeleton className="h-8 w-16 mt-1" /> : kpis.actionRequired}
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5" /> Completed</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-600">
                  {loading ? <Skeleton className="h-8 w-16 mt-1" /> : kpis.completed}
                </p>
              </CardContent>
            </Card>
          </div>
          
          <Card className="border-0 shadow-sm p-8 text-center bg-secondary/20">
            <h3 className="font-semibold text-lg mb-2">Welcome to your workspace</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
              Review assigned citizen requests, verify documents, and process applications seamlessly.
            </p>
            <Button onClick={() => router.push('/dashboard/government?tab=assigned-requests')}>
              View Request Queue
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="assigned-requests" className="space-y-4">
          
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input 
                placeholder="Search by ID, user, property, or service..." 
                className="pl-9 bg-background shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-background shadow-sm">
                  <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="action_required">Action Required</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card className="border-0 shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow>
                  <TableHead>Service & ID</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Submitted On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">Loading queue...</TableCell></TableRow>
                ) : filteredRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <FileCheck className="w-8 h-8 text-muted-foreground/30 mb-2" />
                        <p>No requests match your filters.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequests.map(req => (
                    <TableRow key={req.id} className="hover:bg-secondary/10 transition-colors group cursor-pointer" onClick={() => {
                      setSelectedReq(req);
                      setEditStatus(req.status);
                      setEditNotes(req.notes || "");
                    }}>
                      <TableCell>
                        <div className="font-medium">{req.serviceType}</div>
                        <div className="text-xs text-muted-foreground font-mono mt-0.5">#{req.id.slice(-6).toUpperCase()}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">{req.user?.firstName} {req.user?.lastName}</div>
                        <div className="text-xs text-muted-foreground">{req.user?.email}</div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(req.status)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Request Details / Action Drawer ──────────────── */}
      <Dialog open={!!selectedReq} onOpenChange={(open) => !open && setSelectedReq(null)}>
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden bg-background">
          {selectedReq && (
            <div className="flex flex-col h-[85vh] sm:h-[600px]">
              
              {/* Header */}
              <div className="px-6 py-4 border-b bg-secondary/30 flex items-center justify-between">
                <div>
                  <DialogTitle className="text-lg">Review Request</DialogTitle>
                  <DialogDescription className="text-xs mt-1 font-mono uppercase tracking-widest">
                    ID: {selectedReq.id}
                  </DialogDescription>
                </div>
                {getStatusBadge(selectedReq.status)}
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {/* Left Column: Details */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5"><FileCheck className="w-3.5 h-3.5" /> Service Details</h4>
                      <Card className="border shadow-sm p-4 space-y-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Service Type</p>
                          <p className="font-semibold text-sm">{selectedReq.serviceType}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Date Submitted</p>
                          <p className="font-medium text-sm flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                            {new Date(selectedReq.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </Card>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5"><UserIcon className="w-3.5 h-3.5" /> Applicant Info</h4>
                      <Card className="border shadow-sm p-4 space-y-3">
                        <div>
                          <p className="font-semibold text-sm">{selectedReq.user?.firstName} {selectedReq.user?.lastName}</p>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="w-3.5 h-3.5" /> {selectedReq.user?.email || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="w-3.5 h-3.5" /> {selectedReq.user?.phone || 'N/A'}
                        </div>
                      </Card>
                    </div>
                  </div>

                  {/* Right Column: Context & Documents */}
                  <div className="space-y-6">
                    {selectedReq.property && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Linked Property</h4>
                        <Card className="border shadow-sm p-4 bg-primary/5">
                          <p className="font-semibold text-sm">{selectedReq.property.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{selectedReq.property.location}</p>
                        </Card>
                      </div>
                    )}

                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Applicant Notes</h4>
                      <div className="bg-secondary/30 p-4 rounded-xl text-sm border">
                        {selectedReq.notes ? (
                          <p className="whitespace-pre-wrap">{selectedReq.notes}</p>
                        ) : (
                          <p className="italic text-muted-foreground">No notes provided.</p>
                        )}
                      </div>
                    </div>

                    {selectedReq.metadata && (() => {
                      const meta = parseMetadata(selectedReq.metadata);
                      if (meta && meta.documentUrl) {
                        return (
                          <div>
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Attached Documents</h4>
                            <a href={meta.documentUrl} target="_blank" rel="noopener noreferrer" className="block">
                              <Card className="border border-primary/20 hover:border-primary/50 transition-colors shadow-sm p-4 flex items-center gap-4 bg-primary/5">
                                <div className="w-10 h-10 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                                  <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                  <p className="font-semibold text-sm text-primary">Applicant Document</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">Click to view in new tab</p>
                                </div>
                              </Card>
                            </a>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>

                <hr />

                {/* Processing Actions */}
                <div className="bg-secondary/20 p-5 rounded-xl border space-y-4">
                  <h4 className="text-sm font-semibold flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Update Status & Resolution</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Set Status</Label>
                      <Select value={editStatus} onValueChange={setEditStatus}>
                        <SelectTrigger className="bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="action_required">Action Required (Needs Info)</SelectItem>
                          <SelectItem value="completed">Completed (Approved)</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="sm:col-span-2 space-y-2">
                      <Label>Official Remarks / Resolution Notes</Label>
                      <Textarea 
                        value={editNotes} 
                        onChange={(e) => setEditNotes(e.target.value)} 
                        placeholder="Add internal notes or instructions that will be visible to the applicant..."
                        className="bg-background resize-none"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t bg-secondary/10 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setSelectedReq(null)}>Close</Button>
                <Button onClick={handleUpdateStatus} disabled={saving || (editStatus === selectedReq.status && editNotes === selectedReq.notes)}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  )
}

export default function GovernmentDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    }>
      <GovernmentDashboardContent />
    </Suspense>
  )
}
