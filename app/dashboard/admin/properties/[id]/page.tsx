"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { 
  ArrowLeft, CheckCircle2, XCircle, Home, MapPin, 
  Bed, Bath, Square, User, Phone, Mail, FileText, IndianRupee, Image as ImageIcon,
  Tag, Building
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatINR } from "@/lib/utils";

export default function AdminPropertyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const propertyId = params.id as string;

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [propertyId]);

  async function apiFetch(url: string, options?: RequestInit) {
    const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers ?? {}),
      },
    });
    return res.json();
  }

  async function loadProperty() {
    try {
      const res = await apiFetch(`/api/v1/admin/properties/${propertyId}`);
      if (res.success) {
        setProperty(res.data);
      } else {
        toast.error(res.message || "Failed to load property details");
        router.push("/dashboard/admin?tab=properties");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while loading property");
    } finally {
      setLoading(false);
    }
  }

  const [rejectReasonDialog, setRejectReasonDialog] = useState<boolean>(false);
  const [rejectReasonText, setRejectReasonText] = useState("");

  const [assignPropId, setAssignPropId] = useState<string | null>(null);
  const [assigningLoading, setAssigningLoading] = useState(false);
  const [surveyors, setSurveyors] = useState<any[]>([]);
  const [selectedSurveyor, setSelectedSurveyor] = useState('');

  async function handleStatusUpdate(newStatus: string, isVerified?: boolean, rejectionReason?: string) {
    if (newStatus !== 'rejected' && newStatus !== 'admin_review' && !confirm(`Are you sure you want to mark this property as ${newStatus}?`)) return;
    setActionLoading(true);
    try {
      const res = await apiFetch(`/api/v1/properties/${propertyId}`, {
        method: 'PATCH',
        body: JSON.stringify({ 
          status: newStatus, 
          ...(isVerified !== undefined && { isVerified }),
          ...(rejectionReason !== undefined && { rejectionReason })
        }),
      });
      if (res.success) {
        toast.success(`Property marked as ${newStatus.replace('_', ' ')}`);
        if (newStatus === 'rejected') setRejectReasonDialog(false);
        loadProperty();
      } else {
        toast.error(res.message || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleVerifyDocument(documentId: string) {
    if (!confirm("Are you sure you want to verify this document?")) return;
    
    try {
      const res = await apiFetch(`/api/v1/documents/${documentId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'verified' })
      });
      
      if (res.success || res.ok) {
        toast.success("Document verified successfully!");
        if (property) {
          setProperty({
            ...property,
            documents: property.documents.map((d: any) => d.id === documentId ? { ...d, status: 'verified' } : d)
          });
        }
      } else {
        toast.error(res.message || "Failed to verify document.");
      }
    } catch (err) {
      toast.error("An error occurred");
    }
  }

  const handleOpenAssign = async () => {
    setAssignPropId(propertyId);
    setSelectedSurveyor('');
    try {
      const res = await apiFetch('/api/v1/admin/users?role=surveyor&pageSize=100');
      if (res.ok || res.success) {
        const data = res.data || (await res.json()).data;
        setSurveyors(data || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignSurveyor = async () => {
    if (!assignPropId || !selectedSurveyor) return;
    setAssigningLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/surveys', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: assignPropId,
          surveyorId: selectedSurveyor,
          title: 'Initial Property Verification',
          taskType: 'Verification',
        })
      });
      if (res.success || res.ok) {
        toast.success('Surveyor assigned successfully');
        setAssignPropId(null);
        loadProperty();
      } else {
        toast.error('Failed to assign surveyor');
      }
    } catch (err) {
      toast.error('Network error - could not assign surveyor');
    } finally {
      setAssigningLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-100px)] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground font-medium">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) return null;

  const statusColors: Record<string, string> = {
    draft: "bg-gray-100 text-gray-700",
    submitted: "bg-blue-50 text-blue-700 border-blue-200",
    pending_verification: "bg-[#fef7e0] text-[#f29900] border-[#f29900]/20",
    surveyor_assigned: "bg-[#e8f0fe] text-[#1a73e8] border-[#1a73e8]/20",
    verification_in_progress: "bg-[#e8f0fe] text-[#1a73e8] border-[#1a73e8]/20",
    verification_submitted: "bg-purple-50 text-purple-700 border-purple-200",
    admin_review: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
    approved: "bg-[#e6f4ea] text-[#1e8e3e] border-[#1e8e3e]/20",
    rejected: "bg-[#fce8e6] text-[#d93025] border-[#d93025]/20",
  };

  const features = property.features ? JSON.parse(property.features) : [];

  return (
    <DashboardShell title="Property Details" description="Review and manage property information">
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="icon" className="h-9 w-9 shrink-0 mt-1" onClick={() => router.push("/dashboard/admin?tab=properties")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">{property.title}</h1>
              <Badge variant="outline" className={`px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${statusColors[property.status] || "bg-secondary text-secondary-foreground"}`}>
                {property.status.replace(/_/g, ' ')}
              </Badge>
            </div>
            <p className="flex items-center gap-1.5 text-sm text-gray-500 font-medium">
              <MapPin className="h-4 w-4 text-gray-400" />
              {property.location}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 pt-1">
          {(!property.surveyTasks || property.surveyTasks.length === 0) && (
            <Button 
              variant="outline" size="sm"
              className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-semibold"
              onClick={handleOpenAssign}
            >
              Assign Surveyor
            </Button>
          )}
          <Button 
            variant="outline" size="sm"
            className="border-fuchsia-200 text-fuchsia-700 hover:bg-fuchsia-50 font-semibold"
            onClick={() => handleStatusUpdate('admin_review')}
            disabled={actionLoading || property.status === 'admin_review'}
          >
            Reviewing
          </Button>
          <div title={property.documents?.some((d: any) => d.status !== 'verified') ? "Verify all documents first" : ""}>
            <Button 
              size="sm"
              className="bg-[#004733] hover:bg-[#003324] text-white font-semibold"
              onClick={() => handleStatusUpdate('approved', true)}
              disabled={actionLoading || property.status === 'approved' || property.documents?.some((d: any) => d.status !== 'verified')}
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" /> Approve
            </Button>
          </div>
          <Button 
            variant="outline" size="sm"
            className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:text-red-700 font-semibold"
            onClick={() => { setRejectReasonText(''); setRejectReasonDialog(true); }}
            disabled={actionLoading || property.status === 'rejected'}
          >
            <XCircle className="mr-1.5 h-4 w-4" /> Reject
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Images & Description */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden border-0 shadow-sm rounded-xl">
            <div className="aspect-[16/9] w-full bg-gray-100 relative">
              {property.imageUrl ? (
                <Image src={property.imageUrl} alt={property.title} fill sizes="(max-width: 768px) 100vw, 66vw" className="object-contain" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                  <ImageIcon className="h-12 w-12 mb-2 opacity-50" />
                  <p className="font-medium">No primary image</p>
                </div>
              )}
            </div>
            {property.imageUrls && property.imageUrls.length > 0 && (
              <div className="p-3 bg-white border-t border-gray-100 flex gap-3 overflow-x-auto">
                {property.imageUrls.map((url: string, i: number) => (
                  <div key={i} className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200 hover:border-[#004733] transition-colors cursor-pointer">
                    <Image src={url} alt={`Gallery ${i}`} fill sizes="112px" className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="border border-gray-100 shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900">
                <FileText className="h-5 w-5 text-[#004733]" />
                Description & Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{property.description || "No description provided."}</p>
              </div>
              
              {features.length > 0 && (
                <div>
                  <h4 className="font-bold text-sm mb-3 text-gray-900">Amenities & Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {features.map((f: string, i: number) => (
                      <Badge key={i} variant="outline" className="px-3 py-1.5 bg-gray-50 border-gray-200 text-gray-700 font-medium rounded-lg">
                        {f}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Key Details & Owner Info */}
        <div className="space-y-6">
          {/* Key Facts */}
          <Card className="border border-[#a3e4c4]/50 shadow-sm rounded-xl overflow-hidden bg-gradient-to-b from-[#f4fbf7] to-white">
            <CardContent className="p-6">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <p className="text-xs font-bold text-[#004733]/70 uppercase tracking-wider mb-1">Asking Price</p>
                  <h3 className="text-3xl font-extrabold text-[#004733]">{formatINR(property.price)}</h3>
                </div>
                <Badge variant="outline" className="capitalize bg-white border-[#a3e4c4] text-[#004733] px-3 py-1 font-bold">
                  {property.listingType} For {property.purpose || 'Sale'}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#a3e4c4] transition-colors">
                  <div className="p-2 bg-[#f4fbf7] rounded-lg text-[#004733] shrink-0"><Building className="h-4 w-4" /></div>
                  <div className="min-w-0"><p className="text-[10px] uppercase font-bold text-gray-400">Type</p><p className="font-bold text-gray-900 leading-tight capitalize truncate">{property.listingType || "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#a3e4c4] transition-colors">
                  <div className="p-2 bg-[#f4fbf7] rounded-lg text-[#004733] shrink-0"><Tag className="h-4 w-4" /></div>
                  <div className="min-w-0"><p className="text-[10px] uppercase font-bold text-gray-400">Purpose</p><p className="font-bold text-gray-900 leading-tight capitalize truncate">{property.purpose || "Sale"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#a3e4c4] transition-colors">
                  <div className="p-2 bg-[#f4fbf7] rounded-lg text-[#004733] shrink-0"><Bed className="h-4 w-4" /></div>
                  <div className="min-w-0"><p className="text-[10px] uppercase font-bold text-gray-400">Bedrooms</p><p className="font-bold text-gray-900 leading-tight truncate">{property.beds || "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#a3e4c4] transition-colors">
                  <div className="p-2 bg-[#f4fbf7] rounded-lg text-[#004733] shrink-0"><Bath className="h-4 w-4" /></div>
                  <div className="min-w-0"><p className="text-[10px] uppercase font-bold text-gray-400">Bathrooms</p><p className="font-bold text-gray-900 leading-tight truncate">{property.baths || "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#a3e4c4] transition-colors">
                  <div className="p-2 bg-[#f4fbf7] rounded-lg text-[#004733] shrink-0"><Square className="h-4 w-4" /></div>
                  <div className="min-w-0"><p className="text-[10px] uppercase font-bold text-gray-400">Area</p><p className="font-bold text-gray-900 leading-tight truncate">{property.area ? `${property.area} sqft` : "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-[#a3e4c4] transition-colors">
                  <div className="p-2 bg-[#f4fbf7] rounded-lg text-[#004733] shrink-0"><Home className="h-4 w-4" /></div>
                  <div className="min-w-0"><p className="text-[10px] uppercase font-bold text-gray-400">Property ID</p><p className="font-bold text-gray-900 text-xs truncate max-w-[80px]" title={property.id}>{property.id.slice(-6).toUpperCase()}</p></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Owner Info */}
          <Card className="border border-gray-100 shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900">
                <User className="h-5 w-5 text-[#004733]" />
                Owner Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
                    {property.owner?.profile?.avatarUrl ? (
                      <Image src={property.owner.profile.avatarUrl} alt="Owner Avatar" fill sizes="56px" className="object-cover" />
                    ) : (
                      <span className="font-bold text-gray-400 text-xl">
                        {property.owner?.firstName?.[0] || property.owner?.email?.[0] || '?'}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-lg leading-tight">
                      {property.owner?.firstName ? `${property.owner.firstName} ${property.owner.lastName || ''}` : "Unknown"}
                    </p>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-1">ID: {property.owner?.id.slice(-6)}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4 text-gray-500" />
                    </div>
                    <a href={`mailto:${property.owner?.email}`} className="text-sm font-medium text-gray-700 hover:text-[#004733] truncate">{property.owner?.email}</a>
                  </div>
                  {property.owner?.phone && (
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                        <Phone className="h-4 w-4 text-gray-500" />
                      </div>
                      <a href={`tel:${property.owner.phone}`} className="text-sm font-medium text-gray-700 hover:text-[#004733]">{property.owner.phone}</a>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rejection Details */}
          {property.status === 'rejected' && property.rejectionReason && (
            <Card className="border border-red-200 shadow-sm rounded-xl overflow-hidden bg-red-50">
              <CardContent className="p-5 space-y-2 text-sm text-red-800">
                <span className="font-bold text-red-900 flex items-center gap-2"><XCircle className="h-4 w-4"/> Rejection Reason</span>
                <p className="text-red-700 leading-relaxed">{property.rejectionReason}</p>
              </CardContent>
            </Card>
          )}

          {/* System Info */}
          <Card className="border border-gray-100 shadow-sm rounded-xl overflow-hidden bg-white">
            <CardContent className="p-5 space-y-3 text-xs text-gray-500">
              <div className="flex justify-between items-center"><span className="font-semibold text-gray-400 uppercase">Created On</span> <span className="font-medium text-gray-900">{new Date(property.createdAt).toLocaleString()}</span></div>
              <div className="flex justify-between items-center"><span className="font-semibold text-gray-400 uppercase">Last Updated</span> <span className="font-medium text-gray-900">{new Date(property.updatedAt).toLocaleString()}</span></div>
              <div className="flex justify-between items-center"><span className="font-semibold text-gray-400 uppercase">Verified Status</span> <Badge variant="outline" className={property.isVerified ? "bg-[#e6f4ea] text-[#1e8e3e] border-none" : "bg-gray-100 text-gray-600 border-none"}>{property.isVerified ? "Verified" : "Pending"}</Badge></div>
            </CardContent>
          </Card>
          
          {/* Surveyor Verification Data */}
          <Card className="border border-gray-100 shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
              <CardTitle className="text-base font-bold text-gray-900">Verification Data</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {property.surveyTasks && property.surveyTasks.length > 0 ? (
                <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-bold text-gray-500 uppercase">Survey Status</p>
                    <Badge variant="outline" className="bg-white">{property.surveyTasks[0].status.replace('_', ' ')}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-bold text-gray-500 uppercase">Surveyor</p>
                    <p className="text-sm font-bold text-gray-900">{property.surveyTasks[0].surveyor?.firstName} {property.surveyTasks[0].surveyor?.lastName}</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <User className="h-8 w-8 text-gray-300 mb-2" />
                  <p className="text-sm font-medium text-gray-500">No surveyor assigned yet</p>
                </div>
              )}
              
              {property.documents && property.documents.length > 0 && (
                <div className="border-t border-gray-100 pt-5 space-y-3">
                  <p className="text-xs font-bold text-gray-900 uppercase">Uploaded Documents</p>
                  <div className="space-y-2">
                    {property.documents.map((doc: any) => (
                      <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-200 hover:border-[#a3e4c4] transition-colors shadow-sm group">
                        <div className="h-8 w-8 rounded-lg bg-[#f4fbf7] flex items-center justify-center shrink-0">
                          <FileText className="h-4 w-4 text-[#004733]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <a href={`/api/v1/documents/${doc.id}/download?redirect=1`} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-bold text-gray-900 hover:text-[#004733]">{doc.title}</a>
                          <span className="text-[10px] font-semibold uppercase text-gray-400">{doc.type.replace('_', ' ')}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="outline" className={doc.status === 'verified' ? "text-[#1e8e3e] bg-[#e6f4ea] border-none capitalize" : doc.status === 'rejected' ? "text-red-600 bg-red-50 border-none capitalize" : "text-[#f29900] bg-[#fef7e0] border-none capitalize"}>
                            {doc.status?.replace('_', ' ') || 'pending'}
                          </Badge>
                          {doc.status !== 'verified' && (
                            <Button size="sm" variant="outline" className="h-7 text-[10px] px-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleVerifyDocument(doc.id)}>
                              Verify
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ═══════════ Assign Surveyor Dialog ═══════════ */}
      <Dialog open={!!assignPropId} onOpenChange={(open) => !open && setAssignPropId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Surveyor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Surveyor</Label>
              <Select value={selectedSurveyor} onValueChange={setSelectedSurveyor}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a surveyor..." />
                </SelectTrigger>
                <SelectContent>
                  {surveyors.length === 0 ? (
                    <SelectItem value="none" disabled>No surveyors available</SelectItem>
                  ) : (
                    surveyors.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.firstName || s.lastName ? `${s.firstName} ${s.lastName}` : s.email}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignPropId(null)}>Cancel</Button>
            <Button onClick={handleAssignSurveyor} disabled={!selectedSurveyor || assigningLoading}>
              {assigningLoading ? 'Assigning...' : 'Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════ Reject Reason Dialog ═══════════ */}
      <Dialog open={rejectReasonDialog} onOpenChange={setRejectReasonDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Property</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rejection Reason *</Label>
              <Textarea 
                placeholder="Explain why this property is being rejected..." 
                value={rejectReasonText} 
                onChange={(e) => setRejectReasonText(e.target.value)} 
                className="resize-none"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectReasonDialog(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => handleStatusUpdate('rejected', false, rejectReasonText)} 
              disabled={!rejectReasonText.trim()}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardShell>
  );
}
