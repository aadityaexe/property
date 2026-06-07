import Link from "next/link"
import Image from "next/image"
import { ShieldCheck, Landmark, Home, Search, MapPin, ArrowRight, Star, CheckCircle, FileCheck, Users, Phone, UserCheck, FileText, Building2, BedDouble, Bath, Ruler } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatINR } from "@/lib/utils"
import { AnimatedSection, StaggerChildren, CountUp } from "@/components/animated"
import { HeroSearch } from "@/components/hero-search"
import db from "@/lib/db"

export default async function HomePage() {
  // Fetch data in parallel on the server
  const [
    properties,
    services,
    testimonials,
    howItWorks,
    totalUsers,
    totalVerified
  ] = await Promise.all([
    db.property.findMany({
      where: { status: 'approved' },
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
      }
    }),
    db.service.findMany({
      take: 3,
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
    db.property.count({ where: { status: 'approved', isVerified: true } })
  ])

  // Fallbacks if db is empty
  const defaultServices = [
    { id: '1', title: "Land Verification", description: "Get your land verified by certified experts with on-ground survey and legal checks.", href: "/services/land-verification" },
    { id: '2', title: "Government Services", description: "Hassle-free mutation, Jamabandi, Khasra, and more government services.", href: "/services/government-services" },
    { id: '3', title: "Buy / Sell Property", description: "List or discover verified properties with end-to-end transaction support.", href: "/services/buy-sell-property" },
  ]
  const displayServices = services.length > 0 ? services : defaultServices

  const defaultHowItWorks = [
    { stepNumber: 1, title: 'Submit Request', description: 'Tell us what you need' },
    { stepNumber: 2, title: 'Document Upload', description: 'Upload securely' },
    { stepNumber: 3, title: 'Expert Review', description: 'We review it' },
    { stepNumber: 4, title: 'Get Results', description: 'Receive your report' }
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
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-50 py-20 sm:py-28 lg:py-36">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]"></div>

        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <AnimatedSection variant="fade-down" duration={500}>
              <Badge variant="outline" className="mb-6 bg-white/80 backdrop-blur-md px-4 py-1.5 text-sm border-primary/20 text-primary shadow-sm">
                <CheckCircle className="mr-2 h-4 w-4" /> Trusted by 12,000+ customers
              </Badge>
            </AnimatedSection>

            <AnimatedSection variant="blur-in" delay={150} duration={700}>
              <h1 className="text-balance text-5xl sm:text-6xl md:text-7xl lg:text-[5rem] font-extrabold tracking-tight text-slate-900 leading-[1.05]">
                Verified Properties.<br/>
                Trusted Deals.<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-green-600">Peace of Mind.</span>
              </h1>
            </AnimatedSection>

            <AnimatedSection variant="fade-up" delay={300}>
              <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg sm:text-xl leading-relaxed text-slate-600">
                Bharat Bhoomi Connect ensures every property is verified, every owner is authentic, and every deal is completely secure.
              </p>
            </AnimatedSection>

            {/* Trust Badges */}
            <AnimatedSection variant="fade-up" delay={400} className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {[
                { icon: UserCheck, label: "Owner Verification" },
                { icon: ShieldCheck, label: "Property Verification" },
                { icon: FileCheck, label: "Legal Assistance" },
                { icon: Landmark, label: "Registry Support" }
              ].map((badge, idx) => (
                <div key={idx} className="flex items-center gap-2.5 bg-white border border-border/80 px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-shadow">
                  <badge.icon className="h-4 w-4 text-primary" />
                  <span className="text-[13px] font-bold text-foreground">{badge.label}</span>
                </div>
              ))}
            </AnimatedSection>

            <AnimatedSection variant="scale-up" delay={500} duration={700} className="mt-12 relative z-20">
              <HeroSearch />
            </AnimatedSection>
            
            {/* Service Shortcuts below Search */}
            <AnimatedSection variant="fade-up" delay={600} className="mt-10 relative z-20">
              <div className="mx-auto max-w-7xl rounded-2xl bg-white shadow-lg shadow-primary/5 border border-border/80 overflow-hidden flex flex-col md:flex-row items-stretch">
                {/* Title Column */}
                <div className="bg-secondary/30 p-6 md:p-8 flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-border/80 md:w-1/4 lg:w-1/5 shrink-0">
                  <div className="bg-primary rounded-full p-3.5 text-white mb-4 shadow-sm">
                    <Landmark className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground leading-tight mb-2">One Platform for All</h3>
                  <p className="text-[11px] text-muted-foreground leading-snug">Property Verification &<br/>Government Services</p>
                </div>
                
                {/* Services Grid */}
                <div className="flex-1 grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border/80 bg-white">
                  {[
                    { title: "Mutation &\nRegistry", desc: "Hassle-free\nassistance", icon: FileText },
                    { title: "Land\nVerification", desc: "100% accurate\nrecords", icon: ShieldCheck },
                    { title: "Document\nCheck", desc: "Complete legal\nsupport", icon: FileCheck },
                    { title: "Government\nLiaison", desc: "We handle, you\nrelax", icon: Building2 }
                  ].map((srv, i) => (
                    <Link key={i} href={`/services/${srv.title.replace(/\n/g, ' ').toLowerCase().replace(/ & | /g, '-')}`} className="p-4 md:p-6 lg:p-8 flex flex-col items-center justify-center text-center hover:bg-secondary/10 transition-colors group">
                      <srv.icon className="h-6 w-6 text-primary mb-4 group-hover:scale-110 transition-transform" />
                      <p className="text-[13px] md:text-sm font-bold text-foreground whitespace-pre-line mb-1 md:mb-2">{srv.title}</p>
                      <p className="text-[11px] md:text-xs text-muted-foreground whitespace-pre-line leading-tight">{srv.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Service Cards */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-8 sm:mb-12 text-center">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-foreground">Our Services</h2>
            <p className="mt-3 text-muted-foreground">Everything you need for secure property transactions</p>
          </AnimatedSection>

          <StaggerChildren
            className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
            variant="fade-up"
            staggerMs={150}
          >
            {displayServices.map((s, idx) => {
              const Icon = [ShieldCheck, Landmark, Home][idx % 3]
              const colorClass = ["bg-primary/10 text-primary", "bg-accent/10 text-accent", "bg-chart-3/10 text-chart-3"][idx % 3]
              const href = 'href' in s ? (s as any).href : `/services/${s.slug || s.id}`
              
              return (
                <Link key={s.id} href={href}>
                  <Card className="card-hover group h-full">
                    <CardHeader>
                      <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${colorClass}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-lg">{s.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary transition-all group-hover:gap-2">
                        Learn more <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </StaggerChildren>
        </div>
      </section>

      {/* Trust Section */}
      <section className="border-y border-border bg-card py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-8 sm:mb-12 text-center">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-foreground">Why Trust Bharat Bhoomi?</h2>
          </AnimatedSection>

          <StaggerChildren className="grid gap-4 sm:gap-8 sm:grid-cols-2" variant="fade-up" staggerMs={200}>
            <div className="card-hover flex gap-4 rounded-xl border border-border bg-background p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <ShieldCheck className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Raj Verified</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Every property undergoes rigorous document verification and on-ground survey before getting the Raj Verified badge.
                </p>
              </div>
            </div>
            <div className="card-hover flex gap-4 rounded-xl border border-border bg-background p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10">
                <FileCheck className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">On-Ground + Legal</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Our team combines physical site visits with thorough legal document analysis for comprehensive verification.
                </p>
              </div>
            </div>
          </StaggerChildren>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-8 sm:mb-12 text-center">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-foreground">How It Works</h2>
            <p className="mt-3 text-muted-foreground">Simple 4-step process for all our services</p>
          </AnimatedSection>

          <StaggerChildren
            className="grid gap-8 grid-cols-2 lg:grid-cols-4"
            variant="fade-up"
            staggerMs={150}
          >
            {displayHowItWorks.map((item) => (
              <div key={item.stepNumber} className="group text-center">
                <div className="relative mx-auto mb-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground transition-transform duration-300 group-hover:scale-110">
                    {item.stepNumber}
                  </div>
                  <div className="absolute inset-0 mx-auto flex h-14 w-14 items-center justify-center">
                    <div className="absolute h-14 w-14 rounded-full bg-primary/20 animate-pulse-ring" />
                  </div>
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Stats Counter */}
      <section className="bg-primary py-10 sm:py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-6 grid-cols-2 lg:grid-cols-5 items-center justify-items-center">
            {[
              { end: 5000, suffix: "+", label: "Properties Listed", icon: Home },
              { end: 1200, suffix: "+", label: "Verified Owners", icon: Users },
              { end: 3000, suffix: "+", label: "Documents Verified", icon: FileCheck },
              { end: 4.8, suffix: " / 5", label: "Customer Rating", icon: Star },
              { end: 24, suffix: "/7", label: "Expert Support", icon: Phone },
            ].map((stat, i) => (
              <AnimatedSection key={stat.label} variant="scale-up" delay={i * 100} className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
                <div className="bg-white/10 p-3 rounded-xl">
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CountUp
                    end={stat.end}
                    suffix={stat.suffix}
                    className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-none"
                    decimals={stat.end % 1 !== 0 ? 1 : 0}
                  />
                  <p className="mt-1 text-xs sm:text-sm text-white/80 font-medium">{stat.label}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection variant="fade-right">
            <div className="mb-8 sm:mb-12 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Featured Properties</h2>
                <p className="mt-1 text-sm text-muted-foreground">Handpicked verified properties</p>
              </div>
              <Link href="/properties" className="shrink-0">
                <Button variant="outline" size="sm" className="gap-1 transition-transform hover:scale-[1.02]">View All <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </div>
          </AnimatedSection>

          <StaggerChildren
            className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
            variant="fade-up"
            staggerMs={150}
          >
            {properties.map((p) => (
              <Link key={p.id} href={`/properties/${p.id}`}>
                <Card className="card-hover group h-full rounded-2xl border-border/60 shadow-sm hover:shadow-lg transition-all duration-300 bg-white p-3">
                  <div className="relative h-48 sm:h-52 overflow-hidden bg-secondary rounded-xl">
                    <div className="flex relative h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-110">
                      {p.imageUrl ? (
                        <Image src={p.imageUrl} alt={p.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                      ) : (
                        <Home className="h-12 w-12 text-muted-foreground/30" />
                      )}
                    </div>
                    {p.isVerified && (
                      <Badge className="absolute left-3 top-3 gap-1 bg-white text-primary shadow-sm border-none">
                        <CheckCircle className="h-3 w-3" /> Raj Verified
                      </Badge>
                    )}
                    <div className="absolute right-3 top-3 flex flex-col gap-1 items-end">
                      {p.listingType && <Badge variant="secondary" className="bg-white/80 backdrop-blur-sm text-foreground font-semibold capitalize px-2 shadow-sm border-none">{p.listingType}</Badge>}
                      {p.purpose && <Badge variant="secondary" className="bg-primary/20 backdrop-blur-sm text-primary-900 capitalize px-3 shadow-none border-none">For {p.purpose}</Badge>}
                    </div>
                  </div>
                  <div className="px-1 pt-4 pb-2">
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {p.location}
                    </p>
                    <h3 className="text-lg font-bold text-foreground line-clamp-1">{p.title}</h3>
                    
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground border-t border-border/40 pt-4">
                      {p.beds > 0 && <span className="flex items-center gap-1.5"><BedDouble className="h-3.5 w-3.5"/> {p.beds} Beds</span>}
                      {p.baths > 0 && <span className="flex items-center gap-1.5"><Bath className="h-3.5 w-3.5"/> {p.baths} Baths</span>}
                      {p.area && <span className="flex items-center gap-1.5"><Ruler className="h-3.5 w-3.5"/> {p.area} sq ft</span>}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-2xl font-black text-primary">{formatINR(p.price)}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Testimonials Marquee */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-24 lg:py-32 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 mb-12 text-center">
          <AnimatedSection>
            <h2 className="text-balance text-3xl sm:text-4xl font-bold text-slate-900">What Our Customers Say</h2>
            <p className="mt-4 text-slate-600 text-lg">Real stories from our verified users</p>
          </AnimatedSection>
        </div>

        {testimonials.length === 0 ? (
          <div className="py-4 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Star className="h-6 w-6 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">No reviews yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Be the first to share your experience!</p>
            <Link href="/review" className="mt-3 inline-block">
              <Button variant="outline" size="sm">Leave a Review</Button>
            </Link>
          </div>
        ) : (
          <div className="relative w-full max-w-[100vw] overflow-hidden">
            {/* Gradient Masks */}
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-slate-50 to-transparent z-10 hidden sm:block"></div>
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-slate-50 to-transparent z-10 hidden sm:block"></div>
            
            <div className="flex w-max min-w-full shrink-0 gap-6 animate-[marquee_30s_linear_infinite] hover:[animation-play-state:paused] px-4">
              {/* Duplicate array for seamless infinite scrolling */}
              {[...testimonials, ...testimonials, ...testimonials].map((t, idx) => (
                <Card key={`${t.id}-${idx}`} className="w-[350px] shrink-0 border-border/60 shadow-md bg-white hover:shadow-lg transition-shadow rounded-2xl">
                  <CardContent className="p-8">
                    <div className="mb-4 flex gap-1">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-base italic text-slate-700 leading-relaxed">&quot;{t.text}&quot;</p>
                    <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{t.name}</p>
                        <p className="text-xs text-slate-500">{t.location}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <style dangerouslySetInnerHTML={{__html: `
              @keyframes marquee {
                from { transform: translateX(0); }
                to { transform: translateX(calc(-33.333333% - 8px)); }
              }
            `}} />
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-primary py-12 sm:py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center lg:px-8">
          <AnimatedSection variant="blur-in">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-primary-foreground">Ready to Get Started?</h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm sm:text-base text-primary-foreground/80">
              Join thousands of satisfied customers who trust Bharat Bhoomi for their property needs.
            </p>
          </AnimatedSection>

          <AnimatedSection variant="fade-up" delay={200}>
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Link href="/services/land-verification" className="w-full sm:w-auto">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2 transition-transform hover:scale-[1.03] active:scale-[0.97]">
                  <ShieldCheck className="h-4 w-4" /> Verify Your Land
                </Button>
              </Link>
              <Link href="/properties" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 border-primary-foreground/30 bg-transparent text-primary-foreground transition-transform hover:scale-[1.03] hover:bg-primary-foreground/10 hover:text-primary-foreground active:scale-[0.97]">
                  <Home className="h-4 w-4" /> List Your Property
                </Button>
              </Link>
              <Link href="/contact" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 border-primary-foreground/30 bg-transparent text-primary-foreground transition-transform hover:scale-[1.03] hover:bg-primary-foreground/10 hover:text-primary-foreground active:scale-[0.97]">
                  <Phone className="h-4 w-4" /> Book Consultation
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
