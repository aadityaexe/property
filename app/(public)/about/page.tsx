"use client"

import { ShieldCheck, Users, MapPin, Award, Scale, Zap, CheckCircle2, ArrowRight, Landmark, Eye, CheckCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { AnimatedSection, StaggerChildren, CountUp } from "@/components/animated"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const stats = [
  { label: "Properties Verified", value: 3200, suffix: "+", icon: ShieldCheck },
  { label: "Happy Customers", value: 12000, suffix: "+", icon: Users },
  { label: "Cities Covered", value: 15, suffix: "+", icon: MapPin },
  { label: "Expert Agents", value: 85, suffix: "+", icon: Award },
]

const values = [
  { icon: ShieldCheck, title: "Trust", desc: "The bedrock of our platform; we build enduring relationships secured by truth." },
  { icon: Eye, title: "Transparency", desc: "Complete visibility into every process, ensuring zero hidden surprises." },
  { icon: Scale, title: "Integrity", desc: "Upholding the highest ethical standards and unwavering professional rigor." },
  { icon: CheckCircle2, title: "Reliability", desc: "Delivering fully verified data and dependable legal assurances." },
  { icon: Users, title: "Customer First", desc: "Relentlessly advocating for our clients' security, value, and peace of mind." }
]

const whatWeDo = [
  "Property Buying & Selling Assistance",
  "Land Verification Services",
  "Property Verification Services",
  "Rental Property Solutions",
  "Site Visit Coordination",
  "Government Service Assistance",
  "Documentation Support",
  "Property Trust Score Evaluation"
]

const whyChooseUs = [
  { title: "Verified Property Ecosystem" },
  { title: "Professional Verification Services" },
  { title: "Transparent Processes" },
  { title: "Customer-Centric Approach" },
  { title: "Technology-Driven Operations" },
  { title: "Dedicated Support Team" },
  { title: "Reliable Property Information" },
]

export default function AboutPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative py-20 sm:py-28 overflow-hidden bg-[#002a1b] text-white">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-96 w-96 rounded-full bg-primary/20 blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl opacity-50"></div>
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 text-center">
          <AnimatedSection variant="blur-in" className="mx-auto max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
              <span className="text-sm font-bold uppercase tracking-widest text-emerald-100">About Bharat Bhoomi Connect</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 text-white drop-shadow-sm">Pioneering Trust in India's Real Estate Landscape</h1>
            <p className="text-lg sm:text-xl leading-relaxed text-emerald-100/90 font-medium mb-10 text-justify sm:text-center">
              Bharat Bhoomi Connect (BBC) is an authoritative property and land services platform engineered to eliminate risk and ambiguity from real estate transactions. We empower owners, buyers, investors, and tenants to navigate the property market with absolute confidence, backed by rigorous verification, expert guidance, and state-of-the-art technology.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/services">
                <Button size="lg" className="rounded-full px-8 font-bold text-base h-12 shadow-lg bg-white text-primary hover:bg-emerald-50">
                  Explore Services <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="rounded-full px-8 font-bold text-base h-12 border-white/30 text-white hover:bg-white/10 hover:text-white">
                  Contact Us
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-background relative border-b border-border/50">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <StaggerChildren className="-mt-24 sm:-mt-32 relative z-20 grid gap-6 grid-cols-2 lg:grid-cols-4" variant="fade-up" staggerMs={120}>
            {stats.map((s) => (
              <Card key={s.label} className="group rounded-xl shadow-sm border border-border bg-background hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                <CardContent className="flex flex-col items-center p-8 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                    <s.icon className="h-7 w-7 text-primary" />
                  </div>
                  <CountUp end={s.value} suffix={s.suffix} className="text-3xl font-extrabold text-foreground drop-shadow-sm" />
                  <p className="mt-2 text-xs uppercase tracking-wider font-bold text-muted-foreground">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* The Problem & Our Solution (Story) */}
      <section className="py-20 sm:py-28 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <AnimatedSection variant="fade-right" className="space-y-6">
              <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Our Story & Commitment</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">Redefining Real Estate Through Radical Transparency.</h2>
              <div className="space-y-4 text-lg text-muted-foreground font-medium">
                <p>
                  While traditional platforms stop at listing properties, Bharat Bhoomi Connect goes deeper. We are fundamentally built on trust, transparency, and uncompromising verification. We firmly believe that every property transaction should be anchored in absolute certainty, accurate data, and elite professional assistance.
                </p>
                <p>
                  Our mission is clear: to eradicate the uncertainty typically associated with real estate. We achieve this by deploying structured, physical verification processes, unearthing indisputable facts, and providing unwavering customer advocacy.
                </p>
                <p>
                  <strong>Our Commitment:</strong> We stand dedicated to safeguarding individuals and businesses against property fraud. Whether you are buying, selling, leasing, or simply seeking verification, our ultimate goal is to facilitate a seamless, zero-risk experience supported by undeniable truth.
                </p>
              </div>
            </AnimatedSection>
            
            <AnimatedSection variant="scale-up" className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 blur-3xl rounded-[3rem]"></div>
              <div className="relative rounded-[2rem] border border-border/50 bg-background/80 p-8 sm:p-12 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-8">
                  <div className="flex items-start gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">The Old Way</h4>
                      <p className="text-muted-foreground font-medium text-sm">Uncertainty in property transactions, lack of trustworthy information, and lack of professional guidance.</p>
                    </div>
                  </div>
                  <div className="h-px w-full bg-border/50"></div>
                  <div className="flex items-start gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Landmark className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">The Bharat Bhoomi Way</h4>
                      <p className="text-muted-foreground font-medium text-sm">Every property transaction backed by confidence, accurate information, and professional assistance.</p>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* What We Do Section */}
      <section className="py-20 sm:py-28 bg-background border-b border-border/50">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-14 text-center max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">What We Do</h2>
            <p className="text-lg text-muted-foreground font-medium">Comprehensive property and land services.</p>
          </AnimatedSection>
          
          <StaggerChildren className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" variant="fade-up" staggerMs={100}>
            {whatWeDo.map((item, idx) => (
              <Card key={idx} className="group rounded-xl shadow-sm border border-border bg-background hover:shadow-md transition-all duration-300">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <span className="font-semibold text-foreground">{item}</span>
                </CardContent>
              </Card>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 sm:py-28 bg-background border-b border-border/50">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:gap-20 lg:grid-cols-2 items-center">
            <AnimatedSection variant="fade-right" className="bg-secondary/50 rounded-[2rem] p-8 sm:p-12 border border-border/50">
              <div className="mb-6 inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Our Mission</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-6">Building the Most Trusted Ecosystem</h2>
              <p className="text-lg leading-relaxed text-muted-foreground font-medium">
                To construct India's most secure property ecosystem—simplifying complex transactions, eliminating fraud, and enforcing absolute transparency for every stakeholder.
              </p>
            </AnimatedSection>
            <AnimatedSection variant="fade-left" className="bg-primary/5 rounded-[2rem] p-8 sm:p-12 border border-primary/10">
              <div className="mb-6 inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Our Vision</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-6">The Trusted Property Platform</h2>
              <p className="text-lg leading-relaxed text-muted-foreground font-medium">
                To emerge as India's premier property trust authority, ensuring that every asset, document, and transaction is fortified by flawless verification and unshakeable confidence.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 sm:py-28 bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-14 text-center max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">Our Core Values</h2>
            <p className="text-lg text-muted-foreground font-medium">The principles that guide our decisions, our operations, and our relationship with you.</p>
          </AnimatedSection>
          
          <StaggerChildren className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" variant="fade-up" staggerMs={100}>
            {values.map((val) => (
              <Card key={val.title} className="group border-none shadow-none bg-transparent">
                <CardContent className="p-0">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-primary/30">
                    <val.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{val.title}</h3>
                  <p className="text-muted-foreground font-medium leading-relaxed text-sm">
                    {val.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 sm:py-28 bg-background">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection className="mb-14 text-center max-w-3xl mx-auto">
            <div className="mb-6 inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5">
              <span className="text-xs font-bold text-primary uppercase tracking-widest">The Bharat Bhoomi Advantage</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">Why Choose Bharat Bhoomi Connect?</h2>
          </AnimatedSection>

          <StaggerChildren className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:max-w-5xl mx-auto" variant="fade-up" staggerMs={150}>
            {whyChooseUs.map((item) => (
              <Card key={item.title} className="group rounded-[1rem] shadow-sm border border-border bg-background hover:shadow-md transition-all duration-300 overflow-hidden relative">
                <CardContent className="p-6 relative z-10 flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                </CardContent>
              </Card>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-white">
        <div className="mx-auto max-w-4xl px-4 lg:px-8 text-center">
          <AnimatedSection variant="fade-up">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-6">Bharat Bhoomi Connect</h2>
            <p className="text-xl text-primary-foreground/90 font-medium mb-10 max-w-2xl mx-auto">
              Property Deals Backed by Trust.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/services/land-verification">
                <Button size="lg" className="rounded-full px-8 font-bold text-base h-12 shadow-xl bg-white text-primary hover:bg-emerald-50 hover:scale-105 transition-transform duration-300">
                  Verify My Land Now
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  )
}
