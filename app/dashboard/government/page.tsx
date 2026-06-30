"use client"

import { useState, useEffect, Suspense, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { 
  ClipboardList, Clock, CheckCircle, FileCheck, Search, FileText, 
  MapPin, Phone, Mail, User as UserIcon, Calendar, Filter,
  ChevronRight, Landmark
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard-shell"
import { PremiumStatCard } from "@/components/dashboard/premium-stat-card"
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
  const [activeTab, setActiveTab] = useState(tabParam)

  useEffect(() => {
    setActiveTab(tabParam)
  }, [tabParam])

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
      <Tabs value={activeTab} onValueChange={(v) => {
        setActiveTab(v)
        router.replace(`/dashboard/government?tab=${v}`, { scroll: false })
      }} className="space-y-4">
        
        <TabsList>
          <TabsTrigger value="dashboard">Overview</TabsTrigger>
          <TabsTrigger value="assigned-requests">Request Queue</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <PremiumStatCard label="Total Assigned" value={kpis.total} icon={ClipboardList} colorClass="bg-primary/10 text-primary" loading={loading} />
            <PremiumStatCard label="Pending" value={kpis.pending} icon={Clock} colorClass="bg-slate-500/10 text-slate-600" loading={loading} />
            <PremiumStatCard label="In Progress" value={kpis.inProgress} icon={FileCheck} colorClass="bg-blue-500/10 text-blue-600" loading={loading} />
            <PremiumStatCard label="Action Required" value={kpis.actionRequired} icon={Search} colorClass="bg-amber-500/10 text-amber-600" loading={loading} />
            <PremiumStatCard label="Completed" value={kpis.completed} icon={CheckCircle} colorClass="bg-emerald-500/10 text-emerald-600" loading={loading} />
          </div>
          
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 shadow-sm p-8 sm:p-10 text-center sm:text-left flex flex-col sm:flex-row items-center gap-6 md:gap-10">
            <div className="flex-1">
              <h3 className="font-bold text-2xl mb-3 text-gray-900">Welcome to your workspace</h3>
              <p className="text-muted-foreground text-sm max-w-xl mb-6 leading-relaxed">
                Review assigned citizen requests, verify documents, and process applications seamlessly. Keep track of your queue and ensure timely resolution of all official tasks to serve the community better.
              </p>
              <Button 
                onClick={() => router.replace('/dashboard/government?tab=assigned-requests', { scroll: false })}
                className="w-full sm:w-auto shadow-sm gap-2"
                size="lg"
              >
                View Request Queue <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="hidden sm:flex items-center justify-center p-6 bg-white rounded-full shadow-sm border border-gray-100">
              <Landmark className="w-16 h-16 text-primary/80" />
            </div>
          </div>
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

          <div className="relative flex h-[calc(100vh-280px)] w-full overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
            
            {/* ─── MAIN TABLE SECTION ─── */}
            <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedReq ? 'md:mr-[400px]' : ''}`}>
              <div className="flex-1 overflow-auto bg-white/50">
                {loading ? (
                  <div className="h-32 flex items-center justify-center text-muted-foreground">Loading queue...</div>
                ) : filteredRequests.length === 0 ? (
                  <div className="h-48 flex flex-col items-center justify-center text-muted-foreground">
                    <FileCheck className="w-8 h-8 text-muted-foreground/30 mb-2" />
                    <p>No requests match your filters.</p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Cards View */}
                    <div className="md:hidden flex flex-col divide-y divide-gray-100">
                      {filteredRequests.map(req => (
                        <div 
                          key={req.id} 
                          className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedReq?.id === req.id ? 'bg-primary/5' : ''}`}
                          onClick={() => {
                            setSelectedReq(req);
                            setEditStatus(req.status);
                            setEditNotes(req.notes || "");
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-sm text-gray-900">{req.serviceType}</div>
                              <div className="text-xs text-muted-foreground font-mono mt-0.5">#{req.id.slice(-6).toUpperCase()}</div>
                            </div>
                            {getStatusBadge(req.status)}
                          </div>
                          
                          <div className="flex flex-col gap-1 mt-1 border-t border-gray-50 pt-2">
                            <div className="flex justify-between items-center">
                              <div className="text-sm font-bold text-gray-900">{req.user?.firstName} {req.user?.lastName}</div>
                              <div className="text-xs text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</div>
                            </div>
                            <div className="text-xs text-gray-500">{req.user?.email}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden md:block w-full">
                      <Table>
                        <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Service & ID</TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Applicant</TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Submitted On</TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredRequests.map(req => (
                            <TableRow 
                              key={req.id} 
                              className={`cursor-pointer transition-colors border-b border-gray-50 hover:bg-gray-50/80 ${selectedReq?.id === req.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                              onClick={() => {
                                setSelectedReq(req);
                                setEditStatus(req.status);
                                setEditNotes(req.notes || "");
                              }}
                            >
                              <TableCell className="px-6 py-4">
                                <div className="font-bold text-sm text-gray-900">{req.serviceType}</div>
                                <div className="text-xs text-muted-foreground font-mono mt-0.5">#{req.id.slice(-6).toUpperCase()}</div>
                              </TableCell>
                              <TableCell className="py-4">
                                <div className="text-sm font-bold text-gray-900">{req.user?.firstName} {req.user?.lastName}</div>
                                <div className="text-xs text-gray-500">{req.user?.email}</div>
                              </TableCell>
                              <TableCell className="text-sm text-gray-500 py-4">
                                {new Date(req.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="py-4">
                                {getStatusBadge(req.status)}
                              </TableCell>
                              <TableCell className="text-right py-4 px-6">
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
                                  <Search className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* ─── SLIDE-OVER DETAIL PANEL ─── */}
            <div 
              className={`absolute inset-y-0 right-0 w-full sm:w-[400px] bg-white border-l border-gray-100 shadow-2xl transform transition-transform duration-300 ease-in-out z-20 flex flex-col ${selectedReq ? 'translate-x-0' : 'translate-x-full'}`}
            >
              {selectedReq && (
                <>
                  {/* Panel Header */}
                  <div className="flex-none flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedReq(null)}>
                        X
                      </Button>
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm">Review Request</h3>
                        <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground">ID: {selectedReq.id}</p>
                      </div>
                    </div>
                    {getStatusBadge(selectedReq.status)}
                  </div>

                  {/* Panel Body */}
                  <div className="flex-1 overflow-y-auto p-0">
                    <div className="p-6 space-y-6">
                      
                      {/* Service Details */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5"><FileCheck className="w-3.5 h-3.5" /> Service Details</h4>
                        <Card className="border border-gray-100 shadow-sm p-4 space-y-3 bg-white">
                          <div>
                            <p className="text-xs text-muted-foreground">Service Type</p>
                            <p className="font-semibold text-sm text-gray-900">{selectedReq.serviceType}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Date Submitted</p>
                            <p className="font-medium text-sm flex items-center gap-1.5 text-gray-900">
                              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                              {new Date(selectedReq.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </Card>
                      </div>

                      {/* Applicant Info */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5"><UserIcon className="w-3.5 h-3.5" /> Applicant Info</h4>
                        <Card className="border border-gray-100 shadow-sm p-4 space-y-3 bg-white">
                          <div>
                            <p className="font-bold text-sm text-gray-900">{selectedReq.user?.firstName} {selectedReq.user?.lastName}</p>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="w-3.5 h-3.5" /> {selectedReq.user?.email || 'N/A'}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="w-3.5 h-3.5" /> {selectedReq.user?.phone || 'N/A'}
                          </div>
                        </Card>
                      </div>

                      {/* Linked Property */}
                      {selectedReq.property && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Linked Property</h4>
                          <Card className="border border-gray-100 shadow-sm p-4 bg-primary/5">
                            <p className="font-bold text-sm text-gray-900">{selectedReq.property.title}</p>
                            <p className="text-xs text-muted-foreground mt-1">{selectedReq.property.location}</p>
                          </Card>
                        </div>
                      )}

                      {/* Applicant Notes */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Applicant Notes</h4>
                        <div className="bg-secondary/30 p-4 rounded-xl text-sm border border-gray-100">
                          {selectedReq.notes ? (
                            <p className="whitespace-pre-wrap text-gray-700">{selectedReq.notes}</p>
                          ) : (
                            <p className="italic text-muted-foreground">No notes provided.</p>
                          )}
                        </div>
                      </div>

                      {/* Documents */}
                      {selectedReq.metadata && (() => {
                        const meta = parseMetadata(selectedReq.metadata);
                        if (meta && meta.documentUrl) {
                          return (
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Attached Documents</h4>
                              <a href={meta.documentUrl} target="_blank" rel="noopener noreferrer" className="block">
                                <Card className="border border-primary/20 hover:border-primary/50 transition-colors shadow-sm p-4 flex items-center gap-4 bg-primary/5">
                                  <div className="w-10 h-10 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <p className="font-bold text-sm text-primary">Applicant Document</p>
                                    <p className="text-[10px] text-primary/70 mt-0.5">Click to view</p>
                                  </div>
                                </Card>
                              </a>
                            </div>
                          );
                        }
                        return null;
                      })()}

                      {/* Processing Actions */}
                      <div className="bg-secondary/20 p-5 rounded-xl border border-gray-100 space-y-4">
                        <h4 className="text-sm font-bold flex items-center gap-2 text-gray-900"><CheckCircle className="w-4 h-4 text-primary" /> Resolution</h4>
                        
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Set Status</Label>
                            <Select value={editStatus} onValueChange={setEditStatus}>
                              <SelectTrigger className="bg-white">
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
                          
                          <div className="space-y-2">
                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Official Remarks</Label>
                            <Textarea 
                              value={editNotes} 
                              onChange={(e) => setEditNotes(e.target.value)} 
                              placeholder="Add internal notes or instructions..."
                              className="bg-white resize-none"
                              rows={3}
                            />
                          </div>

                          <Button 
                            className="w-full" 
                            onClick={handleUpdateStatus} 
                            disabled={saving || (editStatus === selectedReq.status && editNotes === (selectedReq.notes || ""))}
                          >
                            {saving ? "Saving..." : "Save Changes"}
                          </Button>
                        </div>
                      </div>

                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </TabsContent>
      </Tabs>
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
