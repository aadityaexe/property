import "./property-detail.css"
import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, CheckCircle, Calendar, User, ArrowLeft, Bed, Bath, Maximize } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatINR } from "@/lib/utils"
import db from "@/lib/db"
import { PropertyInteraction } from "@/components/property-interaction"
import { ImageCarousel } from "@/components/image-carousel"

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  let property = null;
  let sellerId = "";
  try {
    // Validate if the id is a valid 24-character hex string (MongoDB ObjectID)
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    
    if (isValidObjectId) {
      const dbProp = await db.property.findFirst({
        where: { id, status: 'approved' },
        include: { owner: true }
      });
      
      if (dbProp) {
      sellerId = dbProp.ownerId;
      property = {
        ...dbProp,
        image: dbProp.imageUrl,
        imageUrls: dbProp.imageUrls || [],
        verified: dbProp.isVerified,
        type: dbProp.listingType,
        bedrooms: dbProp.beds,
        bathrooms: dbProp.baths,
        seller: dbProp.owner ? `${dbProp.owner.firstName || ''} ${dbProp.owner.lastName || ''}`.trim() || 'Bharat Bhoomi' : 'Bharat Bhoomi',
        listedDate: dbProp.createdAt.toLocaleDateString(),
        area: `${dbProp.area} sq ft`,
      }
      }
    }
  } catch (error) {
    console.error("Invalid property ID or DB error", error)
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center lg:px-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
          <Home className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Property Not Found</h1>
        <p className="mt-2 text-sm text-muted-foreground">This property may have been removed, sold, or the link is invalid.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/properties"><Button>Browse All Properties</Button></Link>
          <Link href="/"><Button variant="outline">Go to Homepage</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-8">
      <Link href="/properties" className="group mb-4 sm:mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to listings
      </Link>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* Image Placeholder */}
          <div className="relative h-56 sm:h-64 animate-[fadeIn_0.5s_ease-out] overflow-hidden rounded-3xl bg-secondary lg:h-96 shadow-md border border-border/40">
            <ImageCarousel 
              images={[...(property.image ? [property.image] : []), ...(property.imageUrls || [])]} 
              title={property.title} 
            />
            {property.verified && (
              <Badge className="absolute left-4 top-4 gap-1 bg-primary text-primary-foreground">
                <CheckCircle className="h-3 w-3" /> Raj Verified
              </Badge>
            )}
          </div>

          <div className="mt-4 sm:mt-6">
            <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground lg:text-3xl">{property.title}</h1>
                <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" /> {property.location}
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl sm:text-3xl font-bold text-primary">{formatINR(property.price)}</p>
                <Badge variant="secondary">{property.type}</Badge>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Property Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {property.bedrooms > 0 && (
                <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-secondary/10 p-4 transition-colors hover:bg-secondary/20">
                  <Bed className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{property.bedrooms} Bedrooms</p>
                  </div>
                </div>
              )}
              {property.bathrooms > 0 && (
                <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-secondary/10 p-4 transition-colors hover:bg-secondary/20">
                  <Bath className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{property.bathrooms} Bathrooms</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-secondary/10 p-4 transition-colors hover:bg-secondary/20">
                <Maximize className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{property.area}</p>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <h2 className="mb-3 text-lg font-semibold text-foreground">Description</h2>
            <p className="leading-relaxed text-muted-foreground">{property.description}</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <Card className="animate-[fadeSlideUp_0.5s_ease-out_both] rounded-2xl border-border/60 shadow-sm bg-white overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base">Seller Information</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{property.seller}</p>
                  <p className="text-xs text-muted-foreground">Property Owner</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" /> Listed on {property.listedDate}
              </div>
            </CardContent>
          </Card>

          <Card className="animate-[fadeSlideUp_0.5s_ease-out_0.1s_both] rounded-2xl border-border/60 shadow-sm bg-white overflow-hidden">
            <PropertyInteraction propertyId={property.id} sellerId={sellerId} />
          </Card>

          <Card className="animate-[fadeSlideUp_0.5s_ease-out_0.2s_both] rounded-2xl border-border/60 shadow-sm bg-white overflow-hidden">
            <CardContent className="p-6">
              <h3 className="mb-2 text-sm font-semibold text-foreground">Need Help?</h3>
              <p className="text-xs text-muted-foreground">Our team can help you with property verification, legal documentation, and more.</p>
              <Link href="/contact">
                <Button variant="outline" size="sm" className="mt-3 w-full">Book Consultation</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
