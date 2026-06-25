import "./property-detail.css"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, CheckCircle, Calendar, User, ArrowLeft, Bed, Bath, Maximize, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatINR } from "@/lib/utils"
import db from "@/lib/db"
import { PropertyInteraction } from "@/components/property-interaction"
import { ImageCarousel } from "@/components/image-carousel"
import { TrustScoreGauge } from "@/components/property/trust-score-gauge"

// ── Helpers ────────────────────────────────────────────────────────────────────

async function fetchProperty(id: string) {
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
      url: `${siteUrl}/properties/${id}`,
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

  // Build WhatsApp message
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210"
  const whatsappText = encodeURIComponent(
    `Hi! I'm interested in the property: ${property.title} in ${property.location}. Could you please share more details?`
  )
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappText}`

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-8">
      <Link
        href="/properties"
        className="group mb-4 sm:mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to listings
      </Link>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* Image Carousel */}
          <div className="relative h-56 sm:h-64 overflow-hidden rounded-xl bg-secondary lg:h-96 shadow-sm border border-border">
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
                <Badge variant="secondary" className="capitalize">{property.type}</Badge>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Property Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {property.bedrooms > 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/20 p-4 transition-colors hover:bg-secondary/40">
                  <Bed className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{property.bedrooms} Bedrooms</p>
                  </div>
                </div>
              )}
              {property.bathrooms > 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/20 p-4 transition-colors hover:bg-secondary/40">
                  <Bath className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{property.bathrooms} Bathrooms</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/20 p-4 transition-colors hover:bg-secondary/40">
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
          {/* Seller Info */}
          <Card className="rounded-xl border border-border shadow-sm overflow-hidden">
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

          {/* Trust Score */}
          {property.trustScore > 0 && (
            <div className="rounded-xl border border-border overflow-hidden">
              <TrustScoreGauge score={property.trustScore} />
            </div>
          )}

          {/* Book Tour / Inquire / Save */}
          <Card className="rounded-xl border border-border shadow-sm overflow-hidden">
            <PropertyInteraction propertyId={property.id} sellerId={sellerId} />
          </Card>

          {/* WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#25D366] bg-[#25D366]/10 px-4 py-3 text-sm font-semibold text-[#128C7E] transition-all hover:bg-[#25D366] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>

          {/* Need Help */}
          <Card className="rounded-xl border border-border shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="mb-2 text-sm font-semibold text-foreground">Need Help?</h3>
              <p className="text-xs text-muted-foreground">
                Our team can help you with property verification, legal documentation, and more.
              </p>
              <Link href="/contact">
                <Button variant="outline" size="sm" className="mt-3 w-full">
                  Book Consultation
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
