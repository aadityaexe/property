"use client"

import Link from "next/link"
import { AnimatedSection } from "@/components/animated"
import { CheckCircle, Home, Building, ShieldCheck, Key, Search, Users, ShieldAlert, Phone, HelpCircle, Star, BadgeCheck, FileText, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ServicesBanner } from "@/components/services-banner"

export default function BuySellPropertyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            <AnimatedSection variant="fade-right">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
                Buy & Sell <span className="text-primary">Property</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
                Experience a seamless, transparent, and verified property transaction ecosystem. Whether you are looking for your dream home or selling a prime asset, we ensure zero spam and 100% legal safety.
              </p>
              
              <ul className="mt-8 space-y-4">
                {[
                  { label: "100% Verified Listings", icon: ShieldCheck },
                  { label: "End-to-End Legal Support", icon: FileText },
                  { label: "No Hidden Charges", icon: CheckCircle }
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-foreground font-medium">
                    <div className="bg-primary/10 p-2 rounded-full text-primary">
                      <item.icon className="h-5 w-5" />
                    </div>
                    {item.label}
                  </li>
                ))}
              </ul>
              
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/properties">
                  <Button size="lg" className="px-8 rounded-xl h-14 text-base font-semibold">
                    Find Properties
                  </Button>
                </Link>
                <Link href="/dashboard/user?tab=properties">
                  <Button size="lg" variant="outline" className="px-8 rounded-xl h-14 text-base font-semibold border-primary/20 text-primary hover:bg-primary/5">
                    List Your Property
                  </Button>
                </Link>
              </div>
            </AnimatedSection>
            
            <AnimatedSection variant="fade-left" delay={200} className="relative">
              <div className="bg-white rounded-3xl shadow-2xl shadow-primary/10 border border-primary/10 p-8 max-w-md mx-auto lg:ml-auto">
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2 mb-6">
                  <Star className="h-6 w-6 text-primary fill-primary" />
                  The Bharat Bhoomi Advantage
                </h3>
                <ul className="space-y-4">
                  {[
                    "Direct connects, zero spam calls",
                    "Assigned relationship managers",
                    "Complete paperwork assistance",
                    "Secure payment gateways"
                  ].map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{reason}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="mt-8 pt-8 border-t border-border">
                  <div className="flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BadgeCheck className="h-8 w-8 text-primary" />
                      <div className="leading-tight">
                        <p className="font-bold text-sm">Premium</p>
                        <p className="text-xs text-muted-foreground">Service Quality</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-8 w-8 text-primary" />
                      <div className="leading-tight">
                        <p className="font-bold text-sm">50k+ Users</p>
                        <p className="text-xs text-muted-foreground">Trust Us</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      <section className="py-8 bg-background">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <ServicesBanner />
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection variant="fade-up" className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground">How It Works</h2>
            <p className="mt-4 text-muted-foreground">A streamlined process designed for your convenience.</p>
          </AnimatedSection>
          
          <div className="grid md:grid-cols-2 gap-12 lg:gap-24">
            {/* For Buyers */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-border pb-4">
                <Search className="h-6 w-6 text-primary" />
                <h3 className="text-2xl font-bold text-foreground">For Buyers</h3>
              </div>
              <div className="relative border-l-2 border-primary/20 ml-3 space-y-8 pb-4">
                {[
                  { title: "Search & Filter", desc: "Browse through 100% verified listings that match your criteria." },
                  { title: "Schedule a Tour", desc: "Book an in-person or virtual property tour with one click." },
                  { title: "Legal Check", desc: "We run a thorough background and title check on the property." },
                  { title: "Close the Deal", desc: "Complete paperwork safely with our expert guidance." }
                ].map((step, idx) => (
                  <AnimatedSection key={idx} variant="fade-right" delay={idx * 100} className="relative pl-8">
                    <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-primary ring-4 ring-background" />
                    <h4 className="font-bold text-lg text-foreground">{step.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
                  </AnimatedSection>
                ))}
              </div>
            </div>

            {/* For Sellers */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 border-b border-border pb-4">
                <Home className="h-6 w-6 text-primary" />
                <h3 className="text-2xl font-bold text-foreground">For Sellers</h3>
              </div>
              <div className="relative border-l-2 border-primary/20 ml-3 space-y-8 pb-4">
                {[
                  { title: "List Your Property", desc: "Upload details, photos, and legal documents securely." },
                  { title: "Get Verified", desc: "Our team verifies your property to give it a 'Premium' badge." },
                  { title: "Receive Inquiries", desc: "Get matched with genuine, pre-qualified buyers only." },
                  { title: "Sell Faster", desc: "Close the transaction smoothly with our dedicated support." }
                ].map((step, idx) => (
                  <AnimatedSection key={idx} variant="fade-left" delay={idx * 100} className="relative pl-8">
                    <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-primary ring-4 ring-background" />
                    <h4 className="font-bold text-lg text-foreground">{step.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
                  </AnimatedSection>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-primary py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-6 grid-cols-2 md:grid-cols-4 items-center justify-items-center">
            {[
              { value: "10,000+", label: "Properties Listed" },
              { value: "98%", label: "Satisfaction Rate" },
              { value: "0", label: "Hidden Fees" },
              { value: "24/7", label: "Expert Support" }
            ].map((stat, i) => (
              <AnimatedSection key={stat.label} variant="fade-up" delay={i * 100} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-sm font-medium text-white/80">{stat.label}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-background">
        <div className="mx-auto max-w-5xl px-4 lg:px-8">
          <AnimatedSection variant="scale-up" className="bg-card border border-border rounded-3xl p-8 md:p-16 text-center shadow-2xl shadow-primary/5">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Ready to Make Your Move?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of satisfied users who have successfully bought and sold properties through Bharat Bhoomi.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup">
                <Button size="lg" className="w-full sm:w-auto px-8 rounded-xl h-14 text-base font-semibold gap-2">
                  Create Free Account <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 rounded-xl h-14 text-base font-semibold">
                  Talk to an Expert
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

    </div>
  )
}
