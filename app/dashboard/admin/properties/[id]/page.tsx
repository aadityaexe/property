"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { 
  ArrowLeft, CheckCircle2, XCircle, Home, MapPin, 
  Bed, Bath, Square, User, Phone, Mail, FileText, IndianRupee, Image as ImageIcon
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
    submitted: "bg-blue-100 text-blue-700",
    pending_verification: "bg-amber-100 text-amber-700",
    surveyor_assigned: "bg-indigo-100 text-indigo-700",
    verification_in_progress: "bg-indigo-100 text-indigo-700",
    verification_submitted: "bg-purple-100 text-purple-700",
    admin_review: "bg-fuchsia-100 text-fuchsia-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  const features = property.features ? JSON.parse(property.features) : [];

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push("/dashboard/admin?tab=properties")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{property.title}</h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
              <MapPin className="h-3.5 w-3.5" />
              {property.location}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Badge className={`px-3 py-1 text-sm font-medium ${statusColors[property.status] || "bg-secondary text-secondary-foreground"}`}>
            {property.status.replace(/_/g, ' ').toUpperCase()}
          </Badge>
          
          <div className="flex items-center gap-2">
            {(!property.surveyTasks || property.surveyTasks.length === 0) && (
              <Button 
                variant="outline" 
                className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                onClick={handleOpenAssign}
              >
                Assign Surveyor
              </Button>
            )}
            <div title={property.documents?.some((d: any) => d.status !== 'verified') ? "Verify all documents first" : ""}>
              <Button 
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => handleStatusUpdate('approved', true)}
                disabled={actionLoading || property.status === 'approved' || property.documents?.some((d: any) => d.status !== 'verified')}
              >
                Approve
              </Button>
            </div>
            <Button 
              variant="outline" 
              className="border-fuchsia-200 text-fuchsia-700 hover:bg-fuchsia-50"
              onClick={() => handleStatusUpdate('admin_review')}
              disabled={actionLoading || property.status === 'admin_review'}
            >
              Reviewing
            </Button>
            <Button 
              variant="outline" 
              className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:text-red-700"
              onClick={() => { setRejectReasonText(''); setRejectReasonDialog(true); }}
              disabled={actionLoading || property.status === 'rejected'}
            >
              Reject
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Images & Description */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden border-0 shadow-sm ring-1 ring-border/50">
            <div className="aspect-[16/9] w-full bg-secondary relative">
              {property.imageUrl ? (
                <Image src={property.imageUrl} alt={property.title} fill sizes="(max-width: 768px) 100vw, 66vw" className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/50">
                  <ImageIcon className="h-12 w-12 mb-2" />
                  <p>No primary image</p>
                </div>
              )}
            </div>
            {property.imageUrls && property.imageUrls.length > 0 && (
              <div className="p-4 bg-background border-t flex gap-2 overflow-x-auto">
                {property.imageUrls.map((url: string, i: number) => (
                  <div key={i} className="relative h-20 w-32 flex-shrink-0 border rounded-md overflow-hidden">
                    <Image src={url} alt={`Gallery ${i}`} fill sizes="128px" className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="border-0 shadow-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Description & Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="prose prose-sm max-w-none">
                <p className="text-muted-foreground whitespace-pre-wrap">{property.description || "No description provided."}</p>
              </div>
              
              {features.length > 0 && (
                <div>
                  <h4 className="font-medium text-sm mb-3">Amenities & Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {features.map((f: string, i: number) => (
                      <Badge key={i} variant="secondary" className="px-3 py-1 bg-secondary/50">{f}</Badge>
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
          <Card className="border-0 shadow-sm ring-1 ring-border/50 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Asking Price</p>
                  <h3 className="text-3xl font-bold text-primary">{formatINR(property.price)}</h3>
                </div>
                <Badge variant="outline" className="capitalize bg-background">{property.listingType}</Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 bg-background p-3 rounded-lg border border-border/50">
                  <div className="p-2 bg-primary/10 rounded-md text-primary"><Bed className="h-4 w-4" /></div>
                  <div><p className="text-xs text-muted-foreground">Bedrooms</p><p className="font-semibold">{property.beds || "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-background p-3 rounded-lg border border-border/50">
                  <div className="p-2 bg-primary/10 rounded-md text-primary"><Bath className="h-4 w-4" /></div>
                  <div><p className="text-xs text-muted-foreground">Bathrooms</p><p className="font-semibold">{property.baths || "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-background p-3 rounded-lg border border-border/50">
                  <div className="p-2 bg-primary/10 rounded-md text-primary"><Square className="h-4 w-4" /></div>
                  <div><p className="text-xs text-muted-foreground">Area</p><p className="font-semibold">{property.area ? `${property.area} sqft` : "—"}</p></div>
                </div>
                <div className="flex items-center gap-3 bg-background p-3 rounded-lg border border-border/50">
                  <div className="p-2 bg-primary/10 rounded-md text-primary"><Home className="h-4 w-4" /></div>
                  <div><p className="text-xs text-muted-foreground">Property ID</p><p className="font-semibold text-xs truncate max-w-[80px]" title={property.id}>{property.id.slice(-6).toUpperCase()}</p></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Owner Info */}
          <Card className="border-0 shadow-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Owner Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 rounded-full bg-secondary flex items-center justify-center overflow-hidden border">
                    {property.owner?.profile?.avatarUrl ? (
                      <Image src={property.owner.profile.avatarUrl} alt="Owner Avatar" fill sizes="48px" className="object-cover" />
                    ) : (
                      <span className="font-bold text-muted-foreground text-lg">
                        {property.owner?.firstName?.[0] || property.owner?.email?.[0] || '?'}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      {property.owner?.firstName ? `${property.owner.firstName} ${property.owner.lastName || ''}` : "Unknown"}
                    </p>
                    <p className="text-sm text-muted-foreground">Owner ID: {property.owner?.id.slice(-6)}</p>
                  </div>
                </div>
                
                <div className="pt-3 border-t space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <a href={`mailto:${property.owner?.email}`} className="text-primary hover:underline">{property.owner?.email}</a>
                  </div>
                  {property.owner?.phone && (
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${property.owner.phone}`} className="hover:text-primary">{property.owner.phone}</a>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rejection Details */}
          {property.status === 'rejected' && property.rejectionReason && (
            <Card className="border-0 shadow-sm ring-1 ring-red-200 bg-red-50">
              <CardContent className="p-4 space-y-2 text-sm text-red-800">
                <span className="font-semibold text-red-900">Rejection Reason:</span>
                <p>{property.rejectionReason}</p>
              </CardContent>
            </Card>
          )}

          {/* System Info */}
          <Card className="border-0 shadow-sm ring-1 ring-border/50">
            <CardContent className="p-4 space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between"><span className="font-medium">Created On:</span> <span>{new Date(property.createdAt).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="font-medium">Last Updated:</span> <span>{new Date(property.updatedAt).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="font-medium">Verified Status:</span> <span>{property.isVerified ? "Yes" : "No"}</span></div>
            </CardContent>
          </Card>
          
          {/* Surveyor Verification Data */}
          <Card className="border-0 shadow-sm ring-1 ring-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Verification Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {property.surveyTasks && property.surveyTasks.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Survey Status</p>
                  <p className="text-sm font-medium capitalize">{property.surveyTasks[0].status.replace('_', ' ')}</p>
                  <p className="text-xs text-muted-foreground mt-2">Surveyor</p>
                  <p className="text-sm">{property.surveyTasks[0].surveyor?.firstName} {property.surveyTasks[0].surveyor?.lastName}</p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No surveyor assigned</p>
              )}
              
              {property.documents && property.documents.length > 0 && (
                <div className="mt-4 border-t pt-4 space-y-2">
                  <p className="text-xs text-muted-foreground font-medium mb-2">Uploaded Documents</p>
                  <div className="space-y-2">
                    {property.documents.map((doc: any) => (
                      <div key={doc.id} className="flex items-center gap-2 p-2 rounded-md bg-secondary/30 text-sm border border-border">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <a href={doc.url} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-primary hover:underline">{doc.title}</a>
                        <Badge variant="outline" className={doc.status === 'verified' ? "text-emerald-600 bg-emerald-50 border-emerald-200 capitalize" : doc.status === 'rejected' ? "text-red-600 bg-red-50 border-red-200 capitalize" : "text-amber-600 bg-amber-50 border-amber-200 capitalize"}>
                          {doc.status?.replace('_', ' ') || 'pending'}
                        </Badge>
                        <span className="text-[10px] uppercase bg-secondary px-1.5 py-0.5 rounded text-muted-foreground shrink-0 hidden sm:block">{doc.type.replace('_', ' ')}</span>
                        {doc.status !== 'verified' && (
                          <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={() => handleVerifyDocument(doc.id)}>
                            Verify
                          </Button>
                        )}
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
  );
}
