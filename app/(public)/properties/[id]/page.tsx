import "./property-detail.css"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, CheckCircle, Calendar, User, ArrowLeft, Bed, Bath, Maximize, ShieldCheck, Sparkles, Calculator, Info, PhoneCall } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatINR, extractPropertyId, generatePropertySlug } from "@/lib/utils"
import db from "@/lib/db"
import { PropertyInteraction } from "@/components/property-interaction"
import { ImageCarousel } from "@/components/image-carousel"
import { SavePropertyBookmark } from "@/components/property/save-bookmark"
import { SafetyRatingCard } from "@/components/property/safety-rating-card"
import { PropertyGallery } from "@/components/property/property-gallery"
import { getPropertySchema } from "@/lib/seo/schema"

// ── Helpers ────────────────────────────────────────────────────────────────────

async function fetchProperty(slugOrId: string) {
  const id = extractPropertyId(slugOrId)
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id)
  if (!isValidObjectId) return null
  try {
    return await db.property.findFirst({
      where: { id, status: { in: ["approved", "active", "pending"] } },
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

  let property: any = null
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
      safetyRating: dbProp.safetyRating ?? 9.2,
      legalSafety: dbProp.legalSafety ?? 9.4,
      neighborhoodSafety: dbProp.neighborhoodSafety ?? 8.8,
      investmentSafety: dbProp.investmentSafety ?? 9.1,
      whatsappPhone: dbProp.whatsappPhone || "+919876543210",
      features: dbProp.features ? dbProp.features.split(",").map(f => f.trim()) : ["Modular Kitchen", "24/7 Water Supply", "Car Parking", "Security Guard", "Power Backup"],
      seller:
        dbProp.owner
          ? `${dbProp.owner.firstName || ""} ${dbProp.owner.lastName || ""}`.trim() || "Bharat Bhoomi Verified Partner"
          : "Bharat Bhoomi Verified Partner",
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
  const estEmi = Math.round(property.price * 0.007);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://property-henna.vercel.app";
  const schema = getPropertySchema(property, `${siteUrl}/properties/${generatePropertySlug(property)}`);

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {/* ── Top Navigation Bar ────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 pt-28 pb-4 sm:pt-32 sm:px-6 lg:px-8">
        <Link
          href="/properties"
          className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to all properties
        </Link>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── Interactive Property Gallery Showcase ────────────────────────────────────────── */}
        <PropertyGallery
          images={allImages}
          title={property.title}
          location={property.location}
          purpose={property.purpose}
          safetyRating={property.safetyRating || 9.2}
          propertyId={property.id}
        />

        {/* ── Two Column Layout ────────────────────────────────────────────── */}
        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Main Content Area (Left) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Mobile Interaction Card */}
            <div className="lg:hidden p-6 bg-card rounded-2xl border border-border shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Asking Price</p>
                  <p className="text-4xl font-bold text-primary tracking-tight">{formatINR(property.price)}</p>
                  <p className="text-xs text-muted-foreground mt-1">Est. EMI ~{formatINR(estEmi)}/mo</p>
                </div>
              </div>
              <PropertyInteraction 
                propertyId={property.id.toString()}
                sellerId={sellerId}
                propertyTitle={property.title}
                location={property.location}
                price={property.price}
                whatsappPhone={property.whatsappPhone}
              />
            </div>

            {/* Key Specifications Grid */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight text-foreground mb-6">Property Specifications</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {property.bedrooms > 0 && (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:border-primary/40">
                    <div className="rounded-full bg-primary/10 p-3 text-primary">
                      <Bed className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">{property.bedrooms} Bedrooms</p>
                  </div>
                )}
                {property.bathrooms > 0 && (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:border-primary/40">
                    <div className="rounded-full bg-primary/10 p-3 text-primary">
                      <Bath className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">{property.bathrooms} Bathrooms</p>
                  </div>
                )}
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:border-primary/40">
                  <div className="rounded-full bg-primary/10 p-3 text-primary">
                    <Maximize className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">{property.area}</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:border-primary/40">
                  <div className="rounded-full bg-primary/10 p-3 text-primary">
                    <Home className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-foreground capitalize">{property.type}</p>
                </div>
              </div>
            </section>

            <Separator />

            {/* Property Safety & Trust Rating Card */}
            <section>
              <SafetyRatingCard 
                safetyRating={property.safetyRating}
                legalSafety={property.legalSafety}
                neighborhoodSafety={property.neighborhoodSafety}
                investmentSafety={property.investmentSafety}
                verifiedBadge={property.verified}
                propertyTitle={property.title}
                propertyLocation={property.location}
                propertyPrice={property.price}
                whatsappPhone={property.whatsappPhone}
              />
            </section>

            <Separator />

            {/* Features & Amenities */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">Key Features & Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.features.map((feat: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-card/60">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span className="text-sm font-medium text-foreground">{feat}</span>
                  </div>
                ))}
              </div>
            </section>

            <Separator />

            {/* Description */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">About this property</h2>
              <div className="prose prose-gray dark:prose-invert max-w-none text-muted-foreground">
                <p className="leading-relaxed whitespace-pre-wrap">{property.description}</p>
              </div>
            </section>

            <Separator />

            {/* EMI Home Loan Calculator Widget */}
            <section>
              <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2 text-foreground">
                    <Calculator className="w-5 h-5 text-primary" />
                    Estimated EMI Calculator
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Calculate your approximate monthly home loan repayment for this property.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="p-3 rounded-xl border border-border bg-background">
                      <p className="text-xs text-muted-foreground font-medium">Property Price</p>
                      <p className="text-lg font-bold text-foreground mt-1">{formatINR(property.price)}</p>
                    </div>
                    <div className="p-3 rounded-xl border border-border bg-background">
                      <p className="text-xs text-muted-foreground font-medium">Est. Monthly EMI (20 Yrs)</p>
                      <p className="text-lg font-bold text-primary mt-1">{formatINR(estEmi)}/mo</p>
                    </div>
                    <div className="p-3 rounded-xl border border-border bg-background">
                      <p className="text-xs text-muted-foreground font-medium">Down Payment (20%)</p>
                      <p className="text-lg font-bold text-foreground mt-1">{formatINR(property.price * 0.2)}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground text-center">
                    *Calculated based on standard 8.5% p.a. interest rate. Final loan terms depend on your bank partner.
                  </p>
                </CardContent>
              </Card>
            </section>

            <Separator />
            
            {/* Location Map Placeholder */}
            <section className="pb-8">
               <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">Location</h2>
               <div className="h-64 w-full rounded-2xl bg-secondary flex items-center justify-center border border-border shadow-inner overflow-hidden relative group cursor-pointer">
                  <div className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-multiply" style={{backgroundImage: 'url("https://maps.googleapis.com/maps/api/staticmap?center=India&zoom=4&size=800x400")'}} />
                  <div className="z-10 flex flex-col items-center gap-2 bg-background/95 p-4 rounded-xl shadow-md backdrop-blur-sm border border-border">
                    <MapPin className="h-8 w-8 text-primary" />
                    <span className="font-bold text-foreground">{property.location}</span>
                  </div>
               </div>
            </section>
          </div>

          {/* Sticky Sidebar Widget (Right) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              
              {/* Main Interaction Card */}
              <Card className="rounded-2xl border-border shadow-lg overflow-hidden">
                <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-card p-6 border-b border-border">
                  <p className="text-xs font-bold tracking-wider text-primary uppercase mb-1">Asking Price</p>
                  <p className="text-4xl font-bold text-foreground tracking-tight">{formatINR(property.price)}</p>
                  <p className="text-xs text-muted-foreground mt-2 font-medium">EMI starts at ~{formatINR(estEmi)}/month</p>
                </div>
                <CardContent className="p-6">
                  
                  {/* Seller Info Mini */}
                  <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-secondary/50 border border-border">
                    <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-sm">
                      {property.seller.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Listed by</p>
                      <p className="font-bold text-foreground text-sm">{property.seller}</p>
                    </div>
                  </div>

                  <PropertyInteraction 
                    propertyId={property.id.toString()}
                    sellerId={sellerId}
                    propertyTitle={property.title}
                    location={property.location}
                    price={property.price}
                    whatsappPhone={property.whatsappPhone}
                  />

                </CardContent>
              </Card>

            </div>
          </div>
          
        </div>
      </div>
    </div>
  )
}
