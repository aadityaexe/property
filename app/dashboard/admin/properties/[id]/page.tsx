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

  async function handleStatusUpdate(newStatus: string) {
    if (!confirm(`Are you sure you want to mark this property as ${newStatus}?`)) return;
    setActionLoading(true);
    try {
      const res = await apiFetch(`/api/v1/properties/${propertyId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus, isVerified: newStatus === 'active' }),
      });
      if (res.success) {
        toast.success(`Property marked as ${newStatus}`);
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
    active: "bg-green-100 text-green-700 hover:bg-green-100",
    pending: "bg-yellow-100 text-yellow-700 hover:bg-yellow-100",
    suspended: "bg-red-100 text-red-700 hover:bg-red-100",
    sold: "bg-blue-100 text-blue-700 hover:bg-blue-100",
    inactive: "bg-gray-100 text-gray-700 hover:bg-gray-100",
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
          <Badge className={`px-3 py-1 text-sm font-medium ${statusColors[property.status] || statusColors.inactive}`}>
            {property.status.toUpperCase()}
          </Badge>
          
          {property.status === 'pending' && (
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:text-red-700"
                onClick={() => handleStatusUpdate('suspended')}
                disabled={actionLoading}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Reject
              </Button>
              <Button 
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => handleStatusUpdate('active')}
                disabled={actionLoading}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Approve
              </Button>
            </div>
          )}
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

          {/* System Info */}
          <Card className="border-0 shadow-sm ring-1 ring-border/50">
            <CardContent className="p-4 space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between"><span className="font-medium">Created On:</span> <span>{new Date(property.createdAt).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="font-medium">Last Updated:</span> <span>{new Date(property.updatedAt).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="font-medium">Verified Status:</span> <span>{property.isVerified ? "Yes" : "No"}</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
