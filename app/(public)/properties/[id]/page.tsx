import "./property-detail.css"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, CheckCircle, Calendar, User, ArrowLeft, Bed, Bath, Maximize, MessageCircle, ShieldCheck, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatINR, extractPropertyId, generatePropertySlug } from "@/lib/utils"
import db from "@/lib/db"
import { PropertyInteraction } from "@/components/property-interaction"
import { ImageCarousel } from "@/components/image-carousel"
import { TrustScoreGauge } from "@/components/property/trust-score-gauge"
import { SavePropertyBookmark } from "@/components/property/save-bookmark"

// ── Helpers ────────────────────────────────────────────────────────────────────

async function fetchProperty(slugOrId: string) {
  const id = extractPropertyId(slugOrId)
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id)
  if (!isValidObjectId) return null
  try {
    return await db.property.findFirst({
      where: { id, status: "approved" },
      include: { owner: true },
    })
  } catch {
    return null
  }
}

// ── Dynamic SEO Metadata ────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const dbProp = await fetchProperty(id)

  if (!dbProp) {
    return {
      title: "Property Not Found | Bharat Bhoomi",
      description: "This property listing could not be found.",
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://property-henna.vercel.app"
  const description =
    dbProp.description?.slice(0, 160) ||
    `${dbProp.listingType} for ${dbProp.purpose} in ${dbProp.location}. ${formatINR(dbProp.price)}.`

  return {
    title: `${dbProp.title} in ${dbProp.location}`,
    description,
    openGraph: {
      title: `${dbProp.title} | Bharat Bhoomi`,
      description,
      url: `${siteUrl}/properties/${generatePropertySlug(dbProp)}`,
      images: dbProp.imageUrl ? [{ url: dbProp.imageUrl, alt: dbProp.title }] : [],
    },
  }
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  let property = null
  let sellerId = ""

  const dbProp = await fetchProperty(id)

  if (dbProp) {
    sellerId = dbProp.ownerId
    property = {
      ...dbProp,
      image: dbProp.imageUrl,
      imageUrls: dbProp.imageUrls || [],
      verified: dbProp.isVerified,
      type: dbProp.listingType,
      bedrooms: dbProp.beds,
      bathrooms: dbProp.baths,
      trustScore: dbProp.trustScore || 0,
      riskLevel: dbProp.riskLevel || 'HIGH',
      seller:
        dbProp.owner
          ? `${dbProp.owner.firstName || ""} ${dbProp.owner.lastName || ""}`.trim() || "Bharat Bhoomi"
          : "Bharat Bhoomi",
      listedDate: dbProp.createdAt.toLocaleDateString(),
      area: `${dbProp.area} sq ft`,
    }
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center lg:px-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
          <Home className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Property Not Found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This property may have been removed, sold, or the link is invalid.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/properties">
            <Button>Browse All Properties</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Go to Homepage</Button>
          </Link>
        </div>
      </div>
    )
  }

  const allImages = [...(property.image ? [property.image] : []), ...(property.imageUrls || [])];

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* ── Top Bar ──────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/properties"
          className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to all properties
        </Link>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── Cinematic Hero Gallery ────────────────────────────────────────── */}
        <div className="mb-8 grid h-[400px] gap-4 sm:h-[500px] md:grid-cols-4 md:grid-rows-2">
          {/* Main Large Image */}
          <div className="relative col-span-1 row-span-1 overflow-hidden rounded-2xl md:col-span-3 md:row-span-2 group">
            <Image
              src={allImages[0] || "/placeholder-property.jpg"}
              alt={property.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            
            {/* Badges Overlay */}
            <div className="absolute left-6 top-6 flex flex-wrap gap-2">
              <Badge className="bg-white/90 text-black backdrop-blur-sm hover:bg-white border-none shadow-sm text-sm px-3 py-1">
                For {property.purpose}
              </Badge>
              {property.verified && (
                <Badge className="bg-primary/90 text-white backdrop-blur-sm hover:bg-primary border-none shadow-sm gap-1 text-sm px-3 py-1">
                  <ShieldCheck className="h-4 w-4" /> Raj Verified
                </Badge>
              )}
            </div>

            {/* Bookmark Wishlist Button */}
            <div className="absolute right-6 top-6 z-10">
              <SavePropertyBookmark propertyId={property.id} />
            </div>
            
            <div className="absolute bottom-6 left-6 text-white text-shadow-sm">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl mb-2 drop-shadow-md">
                {property.title}
              </h1>
              <div className="flex items-center gap-2 text-white/90 font-medium">
                <MapPin className="h-5 w-5" />
                <span className="text-lg">{property.location}</span>
              </div>
            </div>
          </div>

          {/* Side Images */}
          <div className="relative hidden overflow-hidden rounded-2xl md:block group">
            {allImages[1] ? (
              <Image src={allImages[1]} alt="Interior 1" fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
            ) : (
              <div className="h-full w-full bg-secondary/50 flex items-center justify-center">
                <Home className="h-8 w-8 text-muted-foreground/50" />
              </div>
            )}
          </div>
          <div className="relative hidden overflow-hidden rounded-2xl md:block group">
            {allImages[2] ? (
              <>
                <Image src={allImages[2]} alt="Interior 2" fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                {allImages.length > 3 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px] transition-colors hover:bg-black/50 cursor-pointer">
                    <span className="text-white font-semibold text-lg">+{allImages.length - 3} Photos</span>
                  </div>
                )}
              </>
            ) : (
              <div className="h-full w-full bg-secondary/50 flex items-center justify-center">
                <Home className="h-8 w-8 text-muted-foreground/50" />
              </div>
            )}
          </div>
        </div>

        {/* ── Two Column Layout ────────────────────────────────────────────── */}
        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Main Content Area (Left) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Price & Core Specs Mobile (Hidden on Desktop) */}
            <div className="lg:hidden p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Asking Price</p>
                  <p className="text-4xl font-bold text-primary tracking-tight">{formatINR(property.price)}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Button className="flex-1 h-12 text-base rounded-xl shadow-md">Contact Agent</Button>
              </div>
            </div>

            {/* Key Amenities Glass Grid */}
            <section>
              <h2 className="text-2xl font-semibold tracking-tight text-gray-900 mb-6">Property Overview</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {property.bedrooms > 0 && (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] transition-all hover:shadow-md hover:border-primary/20">
                    <div className="rounded-full bg-primary/10 p-3 text-primary">
                      <Bed className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-medium text-gray-600">{property.bedrooms} Beds</p>
                  </div>
                )}
                {property.bathrooms > 0 && (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] transition-all hover:shadow-md hover:border-primary/20">
                    <div className="rounded-full bg-primary/10 p-3 text-primary">
                      <Bath className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-medium text-gray-600">{property.bathrooms} Baths</p>
                  </div>
                )}
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] transition-all hover:shadow-md hover:border-primary/20">
                  <div className="rounded-full bg-primary/10 p-3 text-primary">
                    <Maximize className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-gray-600">{property.area}</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] transition-all hover:shadow-md hover:border-primary/20">
                  <div className="rounded-full bg-primary/10 p-3 text-primary">
                    <Home className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 capitalize">{property.type}</p>
                </div>
              </div>
            </section>

            <Separator className="bg-gray-100" />

            {/* Description */}
            <section>
              <h2 className="text-2xl font-semibold tracking-tight text-gray-900 mb-4">About this property</h2>
              <div className="prose prose-gray max-w-none text-gray-600">
                <p className="leading-loose whitespace-pre-wrap">{property.description}</p>
              </div>
            </section>
            
            <Separator className="bg-gray-100" />
            
            {/* Location Map Placeholder */}
            <section className="pb-8">
               <h2 className="text-2xl font-semibold tracking-tight text-gray-900 mb-4">Location</h2>
               <div className="h-64 w-full rounded-2xl bg-gray-100 flex items-center justify-center border border-gray-200 shadow-inner overflow-hidden relative group cursor-pointer">
                  <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-multiply" style={{backgroundImage: 'url("https://maps.googleapis.com/maps/api/staticmap?center=India&zoom=4&size=800x400")'}} />
                  <div className="z-10 flex flex-col items-center gap-2 bg-white/90 p-4 rounded-xl shadow-sm backdrop-blur-sm">
                    <MapPin className="h-8 w-8 text-primary" />
                    <span className="font-semibold text-gray-900">{property.location}</span>
                  </div>
               </div>
            </section>
          </div>

          {/* Sticky Sidebar Widget (Right) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              
              {/* Main Interaction Card */}
              <Card className="rounded-2xl border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
                <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-white p-6 border-b border-primary/10">
                  <p className="text-sm font-semibold tracking-wide text-primary uppercase mb-1">Asking Price</p>
                  <p className="text-4xl font-bold text-gray-900 tracking-tight">{formatINR(property.price)}</p>
                  <p className="text-sm text-gray-500 mt-2">EMI starts at ~{formatINR(property.price * 0.007)}/month</p>
                </div>
                <CardContent className="p-6">
                  
                  {/* Seller Info Mini */}
                  <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                      {property.seller.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Listed by</p>
                      <p className="font-semibold text-gray-900">{property.seller}</p>
                    </div>
                  </div>

                  <PropertyInteraction 
                    propertyId={property.id.toString()}
                    sellerId={sellerId}
                  />

                </CardContent>
              </Card>

              {/* Trust Score Card */}
              <Card className="rounded-2xl border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                    <ShieldCheck className="h-5 w-5 text-primary" /> 
                    Verification Status
                  </h3>
                  <div className="mb-2">
                    <TrustScoreGauge score={property.trustScore} />
                  </div>
                  <p className="text-xs text-center text-gray-500 mt-4 leading-relaxed">
                    This score is calculated based on document verification, owner history, and legal checks.
                  </p>
                </CardContent>
              </Card>

            </div>
          </div>
          
        </div>
      </div>
    </div>
  )
}
