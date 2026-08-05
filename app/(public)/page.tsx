import Link from "next/link"
export const revalidate = 60;
import Image from "next/image"
import { ShieldCheck, Landmark, Home, Search, MapPin, ArrowRight, Star, CheckCircle, FileCheck, Users, Phone, UserCheck, FileText, Building2, BedDouble, Bath, Ruler, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatINR, generatePropertySlug } from "@/lib/utils"
import { AnimatedSection, StaggerChildren, CountUp } from "@/components/animated"
import { HeroSearch } from "@/components/hero-search"
import db from "@/lib/db"

import { ServicesBanner } from "@/components/services-banner"
import { QuickWhatsappButton } from "@/components/quick-whatsapp-button"
import { buildWhatsAppUrl } from "@/lib/whatsapp"

export default async function HomePage() {
  // Fetch data in parallel on the server
  let properties: any[] = [];
  let services: any[] = [];
  let testimonials: any[] = [];
  let howItWorks: any[] = [];
  let totalUsers = 0;
  let totalVerified = 0;
  let rawSettingsResult: any = null;

  try {
    [
      properties,
      services,
      testimonials,
      howItWorks,
      totalUsers,
      totalVerified,
      rawSettingsResult
    ] = await Promise.all([
      db.property.findMany({
        where: { status: { in: ['approved', 'active'] } },
        take: 3,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          location: true,
          price: true,
          area: true,
          imageUrl: true,
          isVerified: true,
          beds: true,
          baths: true,
          listingType: true,
          purpose: true,
          safetyRating: true,
          whatsappPhone: true,
        }
      }),
      db.service.findMany({
        take: 4,
        orderBy: { createdAt: 'asc' }
      }),
      db.testimonial.findMany({
        where: { isApproved: true },
        take: 3,
        orderBy: { createdAt: 'desc' }
      }),
      db.howItWorksStep.findMany({
        orderBy: { stepNumber: 'asc' }
      }),
      db.user.count(),
      db.property.count({ where: { status: 'approved', isVerified: true } }),
      db.$runCommandRaw({ find: "SiteSettings", limit: 1 }).catch(() => null) as any
    ]);
  } catch (error) {
    console.error("HomePage data fetch error:", error);
  }

  const settingsDoc = rawSettingsResult?.cursor?.firstBatch?.[0] || {};
  const adminStats = {
    properties: settingsDoc.statProperties ?? 5000,
    owners: settingsDoc.statOwners ?? 1200,
    documents: settingsDoc.statDocuments ?? 3000,
    rating: settingsDoc.statRating ?? 4.8,
    support: settingsDoc.statSupport ?? 24
  };

  // Fallbacks if db is empty
  const defaultServices = [
    { id: '1', title: "Land Verification", description: "Get your land verified by certified experts with on-ground survey and legal checks.", href: "/services/land-verification" },
    { id: '2', title: "Government Services", description: "Hassle-free mutation, Jamabandi, Khasra, and more government services.", href: "/services/government-services" },
    { id: '3', title: "Buy / Sell Property", description: "List or discover verified properties with end-to-end transaction support.", href: "/services/buy-sell-property" },
  ]
  const displayServices = services.length > 0 ? services : defaultServices

  const defaultHowItWorks = [
    { stepNumber: 1, title: 'Submit Request', description: 'Select the required verification or government service and provide basic property details through our simple online form.' },
    { stepNumber: 2, title: 'Document Upload', description: 'Securely upload all necessary documents. Our system ensures your personal data remains completely encrypted and safe.' },
    { stepNumber: 3, title: 'Expert Review', description: 'Our legal team and field agents conduct thorough on-ground physical verification and government record checks.' },
    { stepNumber: 4, title: 'Get Results', description: 'Receive a comprehensive, Raj Verified detailed report with complete transparency, valid for official use.' }
  ]
  const displayHowItWorks = howItWorks.length > 0 ? howItWorks : defaultHowItWorks

  // Default Stats
  const stats = {
    totalUsers: totalUsers > 0 ? totalUsers : 12000,
    totalVerified: totalVerified > 0 ? totalVerified : 3200,
    cities: 15,
    agents: 85
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background py-16 sm:py-24 lg:py-36">
        {/* Clean Corporate Background Elements */}
        <div className="absolute inset-0 z-0 pointer-events-none bg-slate-50/50">
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            {/* Left: Text Content */}
            <div className="flex-1 text-center lg:text-left">
              <AnimatedSection variant="fade-down" duration={600}>
                <div className="inline-flex items-center rounded-lg border border-border bg-white px-4 py-1.5 text-sm font-semibold text-foreground shadow-sm mb-8 transition-all hover:bg-slate-50 cursor-default">
                  <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
                  Trusted by 12,000+ customers
                </div>
              </AnimatedSection>

              <AnimatedSection variant="blur-in" delay={150} duration={800}>
                <h1 className="text-balance text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.1]">
                  Verified Properties.<br/>
                  <span className="text-primary">Trusted Deals.</span><br/>
                  Peace of Mind.
                </h1>
              </AnimatedSection>

              <AnimatedSection variant="fade-up" delay={300}>
                <p className="mt-6 max-w-2xl text-pretty text-lg sm:text-xl font-medium leading-relaxed text-muted-foreground">
                  Bharat Bhoomi Connect ensures every property is verified, every owner is authentic, and every deal is secure.
                </p>
              </AnimatedSection>

              <AnimatedSection variant="scale-up" delay={450} duration={800} className="mt-12 relative z-30">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-[2rem] blur-xl opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                  <div className="relative">
                    <HeroSearch />
                  </div>
                </div>
              </AnimatedSection>
            </div>

            {/* Right: Hero Image */}
            <div className="flex-1 hidden lg:flex justify-center items-center">
              <AnimatedSection variant="fade-left" delay={300} duration={800}>
                <div className="relative w-full max-w-xl">
                  {/* Outer glow */}
                  <div className="absolute -inset-6 bg-gradient-to-br from-primary/30 to-accent/20 rounded-[2.5rem] blur-3xl opacity-40"></div>
                  {/* Decorative ring */}
                  <div className="absolute -inset-1 rounded-[2rem] border-2 border-primary/20"></div>
                  {/* Main image */}
                  <Image
                    src="/image.png"
                    alt="Verified property in India"
                    width={700}
                    height={560}
                    className="relative rounded-[1.75rem] shadow-[0_32px_80px_-12px_rgba(0,0,0,0.25)] object-cover w-full aspect-[4/3]"
                    priority
                  />
                  {/* Floating verified badge */}
                  <div className="absolute -bottom-4 -left-4 flex items-center gap-2 bg-white border border-border rounded-2xl px-4 py-2.5 shadow-lg">
                    <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-foreground">Govt. Verified</p>
                      <p className="text-[10px] text-muted-foreground">Plot & Title Checked</p>
                    </div>
                  </div>
                  {/* Floating listings badge */}
                  <div className="absolute -top-4 -right-4 flex items-center gap-2 bg-white border border-border rounded-2xl px-4 py-2.5 shadow-lg">
                    <Home className="h-5 w-5 text-primary shrink-0" />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-foreground">500+ Listings</p>
                      <p className="text-[10px] text-muted-foreground">Across 15 cities</p>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>

          {/* Service Shortcuts below Search */}
          <ServicesBanner className="mt-12" services={displayServices} />

          {/* Trust Badges */}
          <AnimatedSection variant="fade-up" delay={600} className="mt-12 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {[
              { icon: UserCheck, label: "Owner Verification", color: "text-blue-500", bg: "bg-blue-500/10" },
              { icon: ShieldCheck, label: "Property Verification", color: "text-emerald-500", bg: "bg-emerald-500/10" },
              { icon: FileCheck, label: "Legal Assistance", color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: Landmark, label: "Registry Support", color: "text-purple-500", bg: "bg-purple-500/10" }
            ].map((badge, idx) => (
              <div key={idx} className="group flex items-center gap-3 bg-background/80 backdrop-blur-xl border border-border/60 px-5 py-3 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-default">
                <div className={`p-2 rounded-lg ${badge.bg} transition-colors group-hover:bg-background`}>
                  <badge.icon className={`h-5 w-5 ${badge.color}`} />
                </div>
                <span className="text-sm font-bold text-foreground">{badge.label}</span>
              </div>
            ))}
          </AnimatedSection>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 sm:py-20 lg:py-28 bg-secondary/20 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection variant="fade-right">
            <div className="mb-10 sm:mb-16 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">Featured Properties</h2>
                <p className="mt-3 text-lg text-muted-foreground font-medium">Handpicked verified properties ready for you.</p>
              </div>
              <Link href="/properties" className="shrink-0 group">
                <Button variant="outline" size="lg" className="rounded-xl font-bold shadow-sm">
                  View All Properties <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </AnimatedSection>

          <StaggerChildren
            className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3"
            variant="fade-up"
            staggerMs={150}
          >
            {properties.map((p) => {
              const safety = (p.safetyRating ?? 9.2).toFixed(1)
              const waUrl = buildWhatsAppUrl({
                phone: p.whatsappPhone || "+919876543210",
                title: p.title,
                location: p.location,
                price: p.price,
                propertyId: p.id
              })

              return (
                <div key={p.id} className="relative group/card h-full">
                  <Card className="group relative h-full rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 bg-background overflow-hidden flex flex-col">
                    <Link href={`/properties/${generatePropertySlug(p)}`} className="absolute inset-0 z-10 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={p.title} />
                    <div className="relative h-56 sm:h-64 overflow-hidden bg-primary/5">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-80 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <div className="flex relative h-full w-full items-center justify-center transition-transform duration-700 group-hover:scale-110">
                        {p.imageUrl ? (
                          <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(45deg,rgba(0,0,0,0.02)_25%,transparent_25%,transparent_75%,rgba(0,0,0,0.02)_75%,rgba(0,0,0,0.02)),linear-gradient(45deg,rgba(0,0,0,0.02)_25%,transparent_25%,transparent_75%,rgba(0,0,0,0.02)_75%,rgba(0,0,0,0.02))] bg-[size:20px_20px] [background-position:0_0,10px_10px]">
                            <Home className="h-16 w-16 text-primary/20 drop-shadow-sm" />
                          </div>
                        )}
                      </div>
                      <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 items-start pointer-events-none">
                        {p.isVerified && (
                          <Badge className="bg-white/95 backdrop-blur-md text-emerald-600 hover:bg-white shadow-sm border-none gap-1.5 py-1 px-2.5 font-bold text-xs rounded-full">
                            <CheckCircle className="h-3.5 w-3.5" /> Raj Verified
                          </Badge>
                        )}
                        <Badge className="bg-emerald-600/95 backdrop-blur-md text-white shadow-sm border-none gap-1 py-1 px-2.5 font-bold text-xs rounded-full">
                          <ShieldCheck className="h-3.5 w-3.5" /> Safety {safety}/10
                        </Badge>
                      </div>
                      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 items-end pointer-events-none">
                        {p.listingType && <Badge variant="secondary" className="bg-white/95 text-foreground font-bold capitalize px-3 py-1 shadow-sm border-none rounded-md">{p.listingType}</Badge>}
                        {p.purpose && <Badge className="bg-primary text-white capitalize px-3 py-1 shadow-sm border-none rounded-md font-bold">For {p.purpose}</Badge>}
                      </div>
                      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-end justify-between">
                        <span className="text-3xl font-extrabold text-white drop-shadow-md pointer-events-none">{formatINR(p.price)}</span>
                        <QuickWhatsappButton waUrl={waUrl} />
                      </div>
                    </div>
                    <div className="p-6 flex flex-col flex-1 relative z-10 pointer-events-none">
                      <p className="text-[11px] font-extrabold text-muted-foreground mb-2 flex items-center gap-1.5 uppercase tracking-[0.1em]">
                        <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{p.location}</span>
                      </p>
                      <h3 className="text-xl font-bold text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors mb-4">{p.title}</h3>
                      
                      <div className="mt-auto pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-muted-foreground border-t border-border/50">
                        {p.beds > 0 && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-primary/70"/> {p.beds} Beds</span>}
                        {p.baths > 0 && <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-primary/70"/> {p.baths} Baths</span>}
                        {p.area && <span className="flex items-center gap-1.5"><Ruler className="h-4 w-4 text-primary/70"/> {p.area} sqft</span>}
                      </div>
                    </div>
                  </Card>
                </div>
              )
            })}
          </StaggerChildren>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-24 lg:py-28 bg-slate-50 border-t border-border/40">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-12 sm:mb-16 text-center">
            <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">How It Works</h2>
            <p className="mt-4 text-lg text-muted-foreground font-medium">A simple, transparent process for your peace of mind</p>
          </AnimatedSection>

          <div className="relative">
            {/* Connector Line */}
            <div className="absolute top-10 left-[10%] right-[10%] h-1 bg-gradient-to-r from-primary/10 via-primary/50 to-primary/10 hidden lg:block rounded-full"></div>

            <StaggerChildren
              className="grid gap-12 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 relative z-10"
              variant="fade-up"
              staggerMs={150}
            >
              {displayHowItWorks.map((item, i) => (
                <div key={item.stepNumber} className="group text-center relative">
                  <div className="relative mx-auto mb-6 w-16 h-16 sm:w-20 sm:h-20">
                    <div className="relative flex h-full w-full items-center justify-center rounded-xl bg-white border border-border shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-md group-hover:border-primary/50">
                      <span className="text-xl sm:text-2xl font-extrabold text-primary">{item.stepNumber}</span>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground font-medium px-4">{item.description}</p>
                </div>
              ))}
            </StaggerChildren>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-background py-16 sm:py-24 lg:py-28 relative">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
            <AnimatedSection variant="fade-right">
              <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight mb-6">Why Trust<br/><span className="text-primary">Bharat Bhoomi?</span></h2>
              <p className="text-lg text-muted-foreground leading-relaxed font-medium mb-8">
                We combine physical on-ground verification with rigorous legal checks to bring you 100% authentic properties. Zero fraud, zero hidden costs, complete transparency.
              </p>
              <div className="flex gap-6">
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-foreground">100%</span>
                  <span className="text-sm font-bold text-muted-foreground">Legal Accuracy</span>
                </div>
                <div className="w-px bg-border"></div>
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-foreground">0</span>
                  <span className="text-sm font-bold text-muted-foreground">Hidden Fees</span>
                </div>
              </div>
            </AnimatedSection>

            <StaggerChildren className="grid gap-6" variant="fade-left" staggerMs={200}>
              <div className="group flex gap-5 rounded-xl border border-border bg-background p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Raj Verified Standard</h3>
                  <p className="text-base leading-relaxed text-muted-foreground font-medium">
                    Every property undergoes our proprietary verification process before getting the Raj Verified badge.
                  </p>
                </div>
              </div>
              <div className="group flex gap-5 rounded-xl border border-border bg-background p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition-colors duration-300">
                  <FileCheck className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">On-Ground + Legal Check</h3>
                  <p className="text-base leading-relaxed text-muted-foreground font-medium">
                    Our team physically visits every site and matches physical dimensions with official government land records.
                  </p>
                </div>
              </div>
            </StaggerChildren>
          </div>
        </div>
      </section>



      {/* Stats Counter */}
      <section className="relative py-20 sm:py-24 bg-[#002a1b] overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-x-8 gap-y-12 grid-cols-2 md:grid-cols-3 lg:grid-cols-5 items-start justify-items-center">
            {[
              { end: adminStats.properties, suffix: "+", label: "Properties Listed", icon: Home },
              { end: adminStats.owners, suffix: "+", label: "Verified Owners", icon: Users },
              { end: adminStats.documents, suffix: "+", label: "Documents Checked", icon: FileCheck },
              { end: adminStats.rating, suffix: "/5", label: "Customer Rating", icon: Star },
              { end: adminStats.support, suffix: "/7", label: "Expert Support", icon: Phone },
            ].map((stat, i) => (
              <AnimatedSection key={stat.label} variant="scale-up" delay={i * 100} className="flex flex-col items-center text-center group">
                <div className="mb-5 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 group-hover:bg-white/10 transition-all duration-300 group-hover:-translate-y-1">
                  <stat.icon className="h-8 w-8 text-white" />
                </div>
                <div>
                  <CountUp
                    end={stat.end}
                    suffix={stat.suffix}
                    className="text-4xl sm:text-5xl font-extrabold text-white leading-none tracking-tight"
                    decimals={stat.end % 1 !== 0 ? 1 : 0}
                  />
                  <p className="mt-3 text-xs sm:text-sm text-white/80 font-bold uppercase tracking-widest">{stat.label}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Service Cards */}
      <section className="py-16 sm:py-20 lg:py-28 bg-background relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 relative z-10">
          <AnimatedSection className="mb-12 sm:mb-16 text-center">
            <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">Our Services</h2>
            <p className="mt-4 text-lg text-muted-foreground font-medium">Everything you need for secure property transactions</p>
          </AnimatedSection>

          <StaggerChildren
            className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3"
            variant="fade-up"
            staggerMs={150}
          >
            {displayServices.map((s, idx) => {
              const Icon = [ShieldCheck, Landmark, Home][idx % 3]
              const colorTheme = {
                bg: "bg-primary/10",
                text: "text-primary",
                border: "group-hover:border-primary/50",
                shadow: "group-hover:shadow-primary/20",
                gradient: "from-primary/10"
              };
              const href = (s as any).href || `/services/${(s as any).slug || s.id}`
              
              return (
                <Link key={s.id} href={href} className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl">
                  <Card className={`group h-full rounded-xl bg-background border border-border/80 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col ${colorTheme.border}`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${colorTheme.gradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}></div>
                    <CardHeader className="relative z-10 p-6 pb-2">
                      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 ${colorTheme.bg}`}>
                        <Icon className={`h-6 w-6 ${colorTheme.text}`} />
                      </div>
                      <CardTitle className="text-xl font-bold">{s.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10 p-6 pt-2 flex flex-col flex-1">
                      <p className="text-sm leading-relaxed text-muted-foreground font-medium mb-6">{s.description}</p>
                      <div className="mt-auto flex items-center">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full bg-background border border-border group-hover:w-[100px] group-hover:gap-2 transition-all duration-500 overflow-hidden ${colorTheme.text} group-hover:bg-primary/5 group-hover:border-primary/20 group-hover:shadow-sm`}>
                          <span className="whitespace-nowrap opacity-0 w-0 overflow-hidden group-hover:opacity-100 group-hover:w-auto transition-all duration-300 font-bold text-xs">Explore</span>
                          <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </StaggerChildren>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-secondary/20 py-16 sm:py-20 lg:py-28 relative overflow-hidden border-t border-border/50">
        <div className="absolute right-0 top-0 w-1/3 h-full bg-gradient-to-l from-background to-transparent z-10 pointer-events-none hidden lg:block"></div>
        <div className="absolute left-0 top-0 w-1/3 h-full bg-gradient-to-r from-background to-transparent z-10 pointer-events-none hidden lg:block"></div>
        
        <div className="mx-auto max-w-7xl px-4 lg:px-8 relative z-20">
          <AnimatedSection className="mb-12 sm:mb-16 text-center">
            <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">What Our Customers Say</h2>
            <p className="mt-4 text-lg text-muted-foreground font-medium">Real stories from satisfied property buyers and sellers.</p>
          </AnimatedSection>

          {testimonials.length === 0 ? (
            <div className="py-12 text-center bg-background rounded-[2rem] border border-border/50 max-w-xl mx-auto shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Star className="h-8 w-8 text-primary" />
              </div>
              <p className="text-lg font-bold text-foreground">No reviews yet</p>
              <p className="mt-2 text-sm text-muted-foreground font-medium">Be the first to share your experience!</p>
              <Link href="/review" className="mt-6 inline-block">
                <Button variant="default" size="lg" className="rounded-full font-bold">Leave a Review</Button>
              </Link>
            </div>
          ) : (
            <StaggerChildren
              className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3"
              variant="fade-up"
              staggerMs={150}
            >
              {testimonials.map((t) => (
                <Card key={t.id} className="h-full rounded-[2rem] bg-background border border-border/60 shadow-sm hover:shadow-xl transition-shadow duration-300 relative group overflow-hidden">
                  <div className="absolute top-4 right-4 text-8xl font-serif text-primary/5 select-none group-hover:scale-110 group-hover:text-primary/10 transition-all duration-300">"</div>
                  <CardContent className="p-8 relative z-10 flex flex-col h-full justify-between">
                    <div>
                      <div className="mb-6 flex gap-1">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400 drop-shadow-sm" />
                        ))}
                      </div>
                      <p className="text-base leading-relaxed text-foreground font-medium italic">"{t.text}"</p>
                    </div>
                    <div className="mt-8 flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-white font-bold text-lg shadow-sm">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-base font-bold text-foreground">{t.name}</p>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t.location}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </StaggerChildren>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32 m-4 lg:m-8 rounded-xl bg-primary text-primary-foreground shadow-2xl">
        <div className="absolute inset-0 z-0">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-[120px] mix-blend-screen" />
          <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-accent/20 blur-[120px] mix-blend-screen" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff1a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff1a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>
        
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center lg:px-8">
          <AnimatedSection variant="blur-in">
            <h2 className="text-balance text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white">
              Ready to <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-white">Secure</span> Your Property?
            </h2>
            <p className="mx-auto mt-6 text-lg sm:text-xl font-medium text-white/90 leading-relaxed">
              Join thousands of satisfied customers who trust Bharat Bhoomi for their property needs. Verified properties, secure transactions, zero hassle.
            </p>
          </AnimatedSection>

          <AnimatedSection variant="fade-up" delay={200}>
            <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
              <Link href="/services/land-verification" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 rounded-full h-14 px-8 text-base font-bold bg-white text-primary hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all hover:-translate-y-1">
                  <ShieldCheck className="h-5 w-5" /> Verify Your Land
                </Button>
              </Link>
              <Link href="/properties" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 rounded-full h-14 px-8 text-base font-bold bg-white/10 border-white/20 backdrop-blur-md text-white hover:bg-white/20 hover:text-white transition-all hover:-translate-y-1">
                  <Home className="h-5 w-5" /> List Property
                </Button>
              </Link>
              <Link href="/contact" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 rounded-full h-14 px-8 text-base font-bold bg-white/10 border-white/20 backdrop-blur-md text-white hover:bg-white/20 hover:text-white transition-all hover:-translate-y-1">
                  <Phone className="h-5 w-5" /> Book Consultation
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
