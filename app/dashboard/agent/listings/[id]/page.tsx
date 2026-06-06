'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/image-upload';
import { ArrowLeft, Plus, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token') || localStorage.getItem('authToken');
}

async function apiFetch(url: string, options?: RequestInit) {
  const token = getToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  return res.json();
}

export default function EditListingPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [beds, setBeds] = useState('');
  const [baths, setBaths] = useState('');
  const [area, setArea] = useState('');
  const [listingType, setListingType] = useState('apartment');
  const [purpose, setPurpose] = useState('sale');
  const [status, setStatus] = useState('active');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  const [featureInput, setFeatureInput] = useState('');
  const [features, setFeatures] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;

    const fetchListing = async () => {
      try {
        const res = await apiFetch(`/api/v1/agent/listings/${id}`);
        if (res.success && res.data) {
          const listing = res.data;
          setTitle(listing.title || '');
          setLocation(listing.location || '');
          setPrice(listing.price ? listing.price.toString() : '');
          setBeds(listing.beds ? listing.beds.toString() : '');
          setBaths(listing.baths ? listing.baths.toString() : '');
          setArea(listing.area ? listing.area.toString() : '');
          setListingType(listing.listingType || 'apartment');
          setPurpose(listing.purpose || 'sale');
          setStatus(listing.status || 'active');
          setDescription(listing.description || '');
          setImageUrl(listing.imageUrl || '');

          // Safely parse features
          let parsedFeatures: string[] = [];
          if (listing.features) {
            try {
              parsedFeatures = JSON.parse(listing.features);
            } catch (e) {
              if (typeof listing.features === 'string') {
                parsedFeatures = listing.features
                  .split(',')
                  .map((f: string) => f.trim())
                  .filter(Boolean);
              } else if (Array.isArray(listing.features)) {
                parsedFeatures = listing.features;
              }
            }
          }
          setFeatures(parsedFeatures);
        } else {
          toast.error(res.message || 'Failed to load listing details.');
        }
      } catch (err) {
        console.error(err);
        toast.error('An error occurred while fetching listing details.');
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  const handleAddFeature = () => {
    if (featureInput.trim() && !features.includes(featureInput.trim())) {
      setFeatures([...features, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !location || !price || !listingType) {
      toast.error('Title, location, price, and listing type are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/v1/agent/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title,
          location,
          price: parseFloat(price),
          beds: parseInt(beds, 10) || 0,
          baths: parseInt(baths, 10) || 0,
          area: parseFloat(area) || 0,
          listingType,
          purpose,
          status,
          description,
          features,
          imageUrl,
        }),
      });

      if (res.success) {
        toast.success('Listing updated successfully!');
        router.push('/dashboard/agent/listings');
      } else {
        toast.error(res.message || 'Failed to update listing.');
      }
    } catch (err) {
      console.error(err);
      toast.error('An error occurred while updating listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardShell title="Edit Property Listing" description="Modify your property details">
        <div className="flex justify-center items-center h-64">
          <p className="text-muted-foreground text-sm">Loading listing details...</p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Edit Property Listing" description="Modify your property details">
      <Link
        href="/dashboard/agent/listings"
        className="group mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to listings
      </Link>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Listing Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Property Title *</Label>
              <Input
                id="title"
                placeholder="e.g. Modern 3BHK Apartment with Sea View"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  placeholder="e.g. Bandra West, Mumbai"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="price">Price (INR) *</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="e.g. 15000000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 grid-cols-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="beds">Bedrooms</Label>
                <Input
                  id="beds"
                  type="number"
                  placeholder="0"
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="baths">Bathrooms</Label>
                <Input
                  id="baths"
                  type="number"
                  placeholder="0"
                  value={baths}
                  onChange={(e) => setBaths(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="area">Area (sq ft)</Label>
                <Input
                  id="area"
                  type="number"
                  placeholder="0"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="listing-type">Listing Type *</Label>
                <Select value={listingType} onValueChange={setListingType}>
                  <SelectTrigger id="listing-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="villa">Villa</SelectItem>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="land">Land</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="duplex">Duplex</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="purpose">Purpose *</Label>
                <Select value={purpose} onValueChange={setPurpose}>
                  <SelectTrigger id="purpose">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sale">Sale</SelectItem>
                    <SelectItem value="rent">Rent</SelectItem>
                    <SelectItem value="lease">Lease</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="status">Status *</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            </div>

            <ImageUpload
              value={imageUrl}
              onChange={setImageUrl}
              folder="properties"
              label="Property Image"
            />

            <div className="flex flex-col gap-2">
              <Label htmlFor="features">Features / Amenities</Label>
              <div className="flex gap-2">
                <Input
                  id="features"
                  placeholder="e.g. Sea view, Pool, Security"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFeature();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={handleAddFeature}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {features.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {features.map((feat, idx) => (
                    <Badge key={idx} variant="secondary" className="gap-1 pr-1.5 py-1 text-xs">
                      {feat}
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="rounded-full hover:bg-muted p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Provide a detailed description of the property..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link href="/dashboard/agent/listings">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={submitting}>
                <Save className="h-4 w-4 mr-2" />
                {submitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
