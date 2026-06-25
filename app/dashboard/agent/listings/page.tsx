import Link from 'next/link';
import Image from 'next/image';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import db from '@/lib/db';

import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Home, MapPin } from 'lucide-react';
import { ListingsFilters } from '@/components/agent/ListingsFilters';
import { ListingCardActions } from '@/components/agent/ListingCardActions';

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // Parse Search Params (Next 15 requires awaiting searchParams)
  const resolvedParams = await searchParams;
  const page = Math.max(1, parseInt((resolvedParams.page as string) || '1'));
  const pageSize = 10;
  const status = (resolvedParams.status as string) || '';
  const search = (resolvedParams.search as string) || '';

  // Auth check
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const authUser = token ? verifyToken(token) : null;
  
  if (!authUser || (authUser.role !== 'agent' && authUser.role !== 'admin')) {
    redirect('/login');
  }

  // Database fetch
  const where: any = { ownerId: authUser.userId };
  if (status && status !== 'all') where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [listings, total] = await Promise.all([
    db.property.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { inquiries: true } }
      }
    }),
    db.property.count({ where }),
  ]);

  const enrichedListings = listings.map((l) => ({
    id: l.id,
    title: l.title,
    location: l.location,
    price: l.price,
    status: l.status,
    beds: l.beds,
    baths: l.baths,
    area: l.area,
    imageUrl: l.imageUrl,
    inquiries: l._count.inquiries,
    daysOnMarket: Math.floor((Date.now() - new Date(l.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
    commission: l.commission ?? (l.price * 0.02),
  }));

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-300',
    sold: 'bg-blue-100 text-blue-700 border-blue-300',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    draft: 'bg-gray-100 text-gray-700 border-gray-300',
  };

  return (
    <DashboardShell title="My Listings" description="Manage your property listings">
      {/* Filters Component (Client) */}
      <ListingsFilters />

      {/* Listings Grid (Server Rendered) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {enrichedListings.length > 0 ? (
          enrichedListings.map((listing) => (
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

                {/* Actions Component (Client) */}
                <ListingCardActions listingId={listing.id} />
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
      {enrichedListings.length > 0 && (
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Showing {enrichedListings.length} of {total} listings
        </div>
      )}
    </DashboardShell>
  );
}
