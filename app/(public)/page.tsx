"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ShieldCheck, Landmark, Home, Search, MapPin, ArrowRight, Star, CheckCircle, FileCheck, Users, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatINR } from "@/lib/utils"
import { AnimatedSection, StaggerChildren, CountUp } from "@/components/animated"

const defaultServiceCards = [
  { id: '1', title: "Land Verification", description: "Get your land verified by certified experts with on-ground survey and legal checks.", icon: ShieldCheck, href: "/services/land-verification", color: "bg-primary/10 text-primary" },
  { id: '2', title: "Government Services", description: "Hassle-free mutation, Jamabandi, Khasra, and more government services.", icon: Landmark, href: "/services/government-services", color: "bg-accent/10 text-accent" },
  { id: '3', title: "Buy / Sell Property", description: "List or discover verified properties with end-to-end transaction support.", icon: Home, href: "/services/buy-sell-property", color: "bg-chart-3/10 text-chart-3" },
]

export default function HomePage() {
  const router = useRouter();
  const [searchLocation, setSearchLocation] = useState("");
  const [searchType, setSearchType] = useState("");
  const [dynamicProperties, setDynamicProperties] = useState<any[]>([]);
  const [dynamicServices, setDynamicServices] = useState<any[]>(defaultServiceCards);
  const [dynamicTestimonials, setDynamicTestimonials] = useState<any[]>([]);
  const [dynamicHowItWorks, setDynamicHowItWorks] = useState<any[]>([]);
  const [siteStats, setSiteStats] = useState({ totalUsers: 12000, totalVerified: 3200, cities: 15, agents: 85 });

  function handleSearch() {
    const params = new URLSearchParams();
    if (searchLocation.trim()) params.set('search', searchLocation.trim());
    if (searchType) params.set('type', searchType);
    router.push(`/properties${params.toString() ? '?' + params.toString() : ''}`);
  }

  useEffect(() => {
    async function fetchData() {
      try {
        const [propRes, srvRes, testRes, howItWorksRes, statsRes] = await Promise.all([
          fetch('/api/v1/properties?pageSize=3'),
          fetch('/api/v1/services'),
          fetch('/api/v1/testimonials'),
          fetch('/api/v1/how-it-works'),
          fetch('/api/v1/admin/dashboard'),
        ]);

        if (propRes.ok) {
          const propData = await propRes.json();
          if (propData.success && propData.data.length > 0) {
            setDynamicProperties(propData.data);
          }
        }

        if (srvRes.ok) {
          const srvData = await srvRes.json();
          if (srvData.success && srvData.data.length > 0) {
            const mappedServices = srvData.data.map((s: any, idx: number) => ({
              ...s,
              icon: [ShieldCheck, Landmark, Home][idx % 3],
              href: `/services/${s.id}`,
              color: ["bg-primary/10 text-primary", "bg-accent/10 text-accent", "bg-chart-3/10 text-chart-3"][idx % 3]
            }));
            setDynamicServices(mappedServices);
          }
        }

        if (testRes.ok) {
          const testData = await testRes.json();
          if (testData.success && testData.data.length > 0) {
            setDynamicTestimonials(testData.data);
          }
        }

        if (howItWorksRes.ok) {
          const hiwData = await howItWorksRes.json();
          if (hiwData.success && hiwData.data.length > 0) {
            setDynamicHowItWorks(hiwData.data);
          }
        }

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          if (statsData.success && statsData.data) {
            const d = statsData.data;
            setSiteStats(prev => ({
              ...prev,
              totalUsers: d.totalUsers ?? prev.totalUsers,
              totalVerified: d.activeListings ?? prev.totalVerified,
            }));
          }
        }
      } catch (error) {
        console.error('Failed to fetch dynamic data:', error);
      }
    }
    fetchData();
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-card py-16 sm:py-20 lg:py-32">
        {/* Subtle decorative elements */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-24 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-accent/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <AnimatedSection variant="fade-down" duration={500}>
              <Badge variant="secondary" className="mb-4">Trusted by 12,000+ customers</Badge>
            </AnimatedSection>

            <AnimatedSection variant="blur-in" delay={150} duration={700}>
              <h1 className="text-balance text-3xl sm:text-4xl font-bold tracking-tight text-foreground lg:text-6xl">
                {"India's 1st Verified Property Ecosystem"}
              </h1>
            </AnimatedSection>

            <AnimatedSection variant="fade-up" delay={300}>
              <p className="mx-auto mt-4 sm:mt-6 max-w-xl text-pretty text-base sm:text-lg leading-relaxed text-muted-foreground">
                Trusted land verification, seamless government services, and transparent property transactions across Jharkhand and beyond.
              </p>
            </AnimatedSection>

            {/* Search Bar */}
            <AnimatedSection variant="scale-up" delay={500} duration={700}>
              <div className="mx-auto mt-6 sm:mt-8 flex max-w-2xl flex-col gap-3 rounded-xl border border-border bg-background p-3 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 transition-colors focus-within:border-primary">
                    <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Location (e.g. Ranchi)"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 transition-colors focus-within:border-primary">
                    <Home className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <select
                      value={searchType}
                      onChange={(e) => setSearchType(e.target.value)}
                      className="w-full bg-transparent text-sm text-foreground outline-none"
                    >
                      <option value="">Property Type</option>
                      <option value="villa">Villa</option>
                      <option value="apartment">Apartment</option>
                      <option value="land">Land</option>
                      <option value="commercial">Commercial</option>
                      <option value="duplex">Duplex</option>
                    </select>
                  </div>
                </div>
                <Button onClick={handleSearch} className="w-full gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98]">
                  <Search className="h-4 w-4" />
                  Search Properties
                </Button>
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
            {dynamicServices.map((s) => (
              <Link key={s.id || s.href} href={s.href}>
                <Card className="card-hover group h-full">
                  <CardHeader>
                    <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${s.color}`}>
                      <s.icon className="h-6 w-6" />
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
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Trust Section */}
      <section className="border-y border-border bg-card py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-8 sm:mb-12 text-center">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-foreground">Why Trust Raj Real Estate?</h2>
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
            {(dynamicHowItWorks.length > 0 ? dynamicHowItWorks : [
              { step: 1, title: 'Submit Request', description: 'Tell us what you need' },
              { step: 2, title: 'Document Upload', description: 'Upload securely' },
              { step: 3, title: 'Expert Review', description: 'We review it' },
              { step: 4, title: 'Get Results', description: 'Receive your report' }
            ]).map((item) => (
              <div key={item.stepNumber || item.step} className="group text-center">
                <div className="relative mx-auto mb-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground transition-transform duration-300 group-hover:scale-110">
                    {item.stepNumber || item.step}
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
      <section className="border-y border-border bg-primary py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-6 grid-cols-2 sm:gap-8 lg:grid-cols-4">
            {[
              { end: siteStats.totalVerified, suffix: "+", label: "Properties Verified" },
              { end: siteStats.totalUsers, suffix: "+", label: "Happy Customers" },
              { end: siteStats.cities, suffix: "+", label: "Cities Covered" },
              { end: siteStats.agents, suffix: "+", label: "Expert Agents" },
            ].map((stat) => (
              <AnimatedSection key={stat.label} variant="scale-up" className="text-center">
                <CountUp
                  end={stat.end}
                  suffix={stat.suffix}
                  className="text-2xl sm:text-3xl font-bold text-primary-foreground lg:text-4xl"
                />
                <p className="mt-1 text-xs sm:text-sm text-primary-foreground/70">{stat.label}</p>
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
            {dynamicProperties.map((p) => (
              <Link key={p.id} href={`/properties/${p.id}`}>
                <Card className="card-hover group overflow-hidden">
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-secondary">
                    <div className="flex relative h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-110">
                      {p.imageUrl || p.image ? (
                        <Image src={p.imageUrl || p.image} alt={p.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                      ) : (
                        <Home className="h-12 w-12 text-muted-foreground/30" />
                      )}
                    </div>
                    {p.isVerified && (
                      <Badge className="absolute left-3 top-3 gap-1 bg-primary text-primary-foreground">
                        <CheckCircle className="h-3 w-3" /> Verified
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">{p.location}</p>
                    <h3 className="mt-1 text-sm sm:text-base font-semibold text-foreground line-clamp-1">{p.title}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-base sm:text-lg font-bold text-primary">{formatINR(p.price)}</span>
                      <span className="text-xs text-muted-foreground">{p.area}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-border bg-card py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-8 sm:mb-12 text-center">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-foreground">What Our Customers Say</h2>
          </AnimatedSection>

          {dynamicTestimonials.length === 0 ? (
            <div className="py-4 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Star className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">No reviews yet</p>
              <p className="mt-1 text-xs text-muted-foreground">Be the first to share your experience!</p>
              <Link href="/contact" className="mt-3 inline-block">
                <Button variant="outline" size="sm">Leave a Review</Button>
              </Link>
            </div>
          ) : (
            <StaggerChildren
              className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
              variant="fade-up"
              staggerMs={150}
            >
              {dynamicTestimonials.map((t) => (
                <Card key={t.id} className="card-hover h-full">
                  <CardContent className="p-6">
                    <div className="mb-3 flex gap-1">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{`"${t.text}"`}</p>
                    <div className="mt-4 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.location}</p>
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
      <section className="relative overflow-hidden bg-primary py-12 sm:py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center lg:px-8">
          <AnimatedSection variant="blur-in">
            <h2 className="text-balance text-2xl sm:text-3xl font-bold text-primary-foreground">Ready to Get Started?</h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm sm:text-base text-primary-foreground/80">
              Join thousands of satisfied customers who trust Raj Real Estate for their property needs.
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
