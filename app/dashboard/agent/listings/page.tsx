'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAgent } from '@/src/hooks/useAgent';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Home, MapPin, Search, Plus, Edit, Trash2 } from 'lucide-react';

export default function ListingsPage() {
  const { listings, listingsLoading, listingsPagination, getListings, deleteListing } = useAgent();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    getListings(1, 10, statusFilter, searchQuery);
  }, [statusFilter, searchQuery, getListings]);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this listing?')) {
      try {
        await deleteListing(id);
        setDeleteId(null);
      } catch (error) {
        console.error('Failed to delete listing:', error);
      }
    }
  };

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-300',
    sold: 'bg-blue-100 text-blue-700 border-blue-300',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    draft: 'bg-gray-100 text-gray-700 border-gray-300',
  };

  return (
    <DashboardShell title="My Listings" description="Manage your property listings">
      {/* Filters */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search listings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? undefined : v)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>

        <Link href="/dashboard/agent/listings/new" className="justify-self-end">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Listing
          </Button>
        </Link>
      </div>

      {/* Listings Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listingsLoading ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">Loading listings...</div>
        ) : listings.length > 0 ? (
          listings.map((listing) => (
            <Card key={listing.id} className="card-hover overflow-hidden flex flex-col">
              {/* Property Image / Placeholder */}
              <div className="relative h-40 bg-secondary overflow-hidden flex items-center justify-center">
                {listing.imageUrl ? (
                  <Image src={listing.imageUrl} alt={listing.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                ) : (
                  <Home className="h-8 w-8 text-muted-foreground/30" />
                )}
              </div>

              <CardContent className="flex-1 p-4 flex flex-col gap-3">
                <div>
                  <h3 className="font-semibold text-foreground line-clamp-1">{listing.title}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-3 w-3" />
                    <span className="line-clamp-1">{listing.location}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-primary">₹{(listing.price / 100000).toFixed(1)}L</p>
                  <Badge variant="outline" className={statusColors[listing.status] || ''}>
                    {listing.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-muted-foreground">
                    <p className="text-xs">Bedrooms</p>
                    <p className="font-semibold text-foreground">{listing.beds}</p>
                  </div>
                  <div className="text-muted-foreground">
                    <p className="text-xs">Bathrooms</p>
                    <p className="font-semibold text-foreground">{listing.baths}</p>
                  </div>
                  <div className="text-muted-foreground">
                    <p className="text-xs">Area (sqft)</p>
                    <p className="font-semibold text-foreground">{listing.area}</p>
                  </div>
                  <div className="text-muted-foreground">
                    <p className="text-xs">Days Listed</p>
                    <p className="font-semibold text-foreground">{listing.daysOnMarket}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground border-t pt-3">
                  <span>{listing.inquiries} inquiries</span>
                  <span>•</span>
                  <span>₹{(listing.commission / 1000).toFixed(0)}K commission</span>
                </div>

                <div className="flex gap-2 mt-2">
                  <Link href={`/dashboard/agent/listings/${listing.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full gap-1">
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(listing.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Home className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No listings found</p>
            <Link href="/dashboard/agent/listings/new">
              <Button className="mt-4" size="sm">
                Create Your First Listing
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Pagination Info */}
      {listings.length > 0 && (
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Showing {listings.length} of {listingsPagination.total} listings
        </div>
      )}
    </DashboardShell>
  );
}
