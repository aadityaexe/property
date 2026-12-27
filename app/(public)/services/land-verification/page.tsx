"use client"

import Link from "next/link"
import { AnimatedSection } from "@/components/animated"
import { CheckCircle, Map, ShieldCheck, FileSearch, FileText, Search, Users, ShieldAlert, Phone, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ServicesBanner } from "@/components/services-banner"

export default function LandVerificationPage() {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            <AnimatedSection variant="fade-right">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
                Land <span className="text-primary">Verification</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
                Secure your property investment with our comprehensive land verification services. Our experts conduct thorough checks to ensure the land you are buying is free from legal disputes, unauthorized occupations, and title flaws.
              </p>
              
              <ul className="mt-8 space-y-4">
                {[
                  { label: "On-ground Survey", icon: Map },
                  { label: "Legal Document Checks", icon: FileSearch },
                  { label: "Certified Experts", icon: Users }
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-foreground font-medium">
                    <div className="bg-primary/10 p-2 rounded-full text-primary">
                      <item.icon className="h-5 w-5" />
                    </div>
                    {item.label}
                  </li>
                ))}
              </ul>
              
              <div className="mt-10 flex gap-4">
                <Button size="lg" className="px-8 rounded-xl h-14 text-base font-semibold" asChild>
                  <Link href="/contact">Request Verification</Link>
                </Button>
                <Button size="lg" variant="outline" className="px-8 rounded-xl h-14 text-base font-semibold border-primary/20 text-primary hover:bg-primary/5" asChild>
                  <Link href="/contact">Talk to Expert</Link>
                </Button>
              </div>
            </AnimatedSection>
            
            <AnimatedSection variant="fade-left" delay={200} className="relative">
              <div className="bg-white rounded-3xl shadow-2xl shadow-primary/10 border border-primary/10 p-8 max-w-md mx-auto lg:ml-auto">
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2 mb-6">
                  <HelpCircle className="h-6 w-6 text-primary" />
                  Why Land Verification is Important?
                </h3>
                <ul className="space-y-4">
                  {[
                    "Identify disputes before purchase",
                    "Ensure title clear from encumbrances",
                    "Avoid future litigation",
                    "Complete peace of mind"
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
                      <ShieldCheck className="h-8 w-8 text-primary" />
                      <div className="leading-tight">
                        <p className="font-bold text-sm">BBC Verified</p>
                        <p className="text-xs text-muted-foreground">100% Trust</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-8 w-8 text-primary" />
                      <div className="leading-tight">
                        <p className="font-bold text-sm">Legal Safe</p>
                        <p className="text-xs text-muted-foreground">Zero Risk</p>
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

      {/* What's Included */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatedSection variant="fade-up" className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground">What's Included in Land Verification</h2>
            <p className="mt-4 text-muted-foreground">A complete 360-degree audit of the property.</p>
          </AnimatedSection>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { title: "Title Search", desc: "Verifying the legal ownership history.", icon: Search },
              { title: "Boundary Verification", desc: "On-ground measurement matches docs.", icon: Map },
              { title: "Ownership History", desc: "Check past transactions for frauds.", icon: Users },
              { title: "Encumbrance Check", desc: "Ensure no pending loans or dues.", icon: ShieldAlert },
              { title: "On-site Inspection", desc: "Physical visit by our experts.", icon: FileText }
            ].map((feature, idx) => (
              <AnimatedSection key={idx} variant="scale-up" delay={idx * 100} className="bg-card border border-border p-6 rounded-2xl hover:shadow-lg hover:border-primary/20 transition-all text-center group">
                <div className="bg-primary/5 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
                  <feature.icon className="h-8 w-8" />
                </div>
                <h4 className="font-bold text-foreground mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-primary py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-6 grid-cols-2 md:grid-cols-4 items-center justify-items-center">
            {[
              { value: "3000+", label: "Verifications Done" },
              { value: "100%", label: "Accuracy Rate" },
              { value: "24 Hrs", label: "Initial Report" },
              { value: "50+", label: "Legal Experts" }
            ].map((stat, i) => (
              <AnimatedSection key={stat.label} variant="fade-up" delay={i * 100} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-sm font-medium text-white/80">{stat.label}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
