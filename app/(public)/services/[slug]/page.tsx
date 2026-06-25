import "./service-detail.css"
import Link from "next/link"
import { ArrowLeft, CheckCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatINR } from "@/lib/utils"
import { ServicesBanner } from "@/components/services-banner"
import { AnimatedSection, StaggerChildren } from "@/components/animated"
import db from "@/lib/db"

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  
  // Server-side fetch
  const servicesList = await db.service.findMany()
  const govtServicesList = await db.govtService.findMany({ orderBy: { createdAt: 'desc' } })
  
  const service = servicesList.find((s) => s.slug === slug)

  if (!service) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center lg:px-8 text-foreground">
        Service not found
      </div>
    )
  }

  const isGovt = slug === "government-services"

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 lg:px-8 lg:pt-36">
      <Link href="/" className="group mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to Home
      </Link>
      
      <AnimatedSection className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-foreground lg:text-4xl">{service.title || service.id}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{service.description}</p>
      </AnimatedSection>

      <div className="mb-12">
        <ServicesBanner services={servicesList} />
      </div>

      <div className="mb-12">
        <AnimatedSection>
          <h2 className="mb-6 text-xl font-semibold text-foreground">{"What's Included"}</h2>
        </AnimatedSection>
        <StaggerChildren className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" variant="fade-up" staggerMs={100}>
          {(service.features && Array.isArray(service.features) ? service.features : []).map((feature: any, idx: number) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
              <span className="font-medium text-foreground">{feature}</span>
            </div>
          ))}
        </StaggerChildren>
      </div>

      {isGovt && govtServicesList.length > 0 && (
        <div className="mb-12">
          <AnimatedSection>
            <h2 className="mb-6 text-xl font-semibold text-foreground">Available Services</h2>
          </AnimatedSection>
          <StaggerChildren className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" variant="fade-up" staggerMs={100}>
            {govtServicesList.map((gs, idx) => (
              <Card key={gs.id} className="card-hover h-full rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 bg-background group">
                <CardHeader>
                  <CardTitle className="text-base font-bold group-hover:text-primary transition-colors">{gs.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{gs.description}</p>
                  <div className="mt-auto border-t border-border pt-4 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-foreground">{formatINR(gs.fee)}</span>
                      <span className="text-sm font-medium text-muted-foreground">{gs.estimatedDays} Days</span>
                    </div>
                    <Link href={`/dashboard/user?tab=govt-requests&service=${encodeURIComponent(gs.name)}`}>
                      <Button className="w-full gap-2 transition-transform hover:scale-[1.02]">
                        Apply Now <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </StaggerChildren>
        </div>
      )}

      {/* CTA */}
      <AnimatedSection variant="scale-up" delay={200} className="rounded-xl bg-primary p-8 text-center lg:p-12 shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-primary-foreground">Get Started Today</h2>
          <p className="mx-auto mt-3 max-w-lg text-primary-foreground/80">
            Sign up to access our {service.title?.toLowerCase() || 'premium'} services and get expert support.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/auth/signup">
              <Button size="lg" variant="secondary" className="transition-transform hover:scale-[1.03] active:scale-[0.97]">Create Account</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground transition-transform hover:scale-[1.03] hover:bg-primary-foreground/10 hover:text-primary-foreground active:scale-[0.97]">
                Talk to Expert
              </Button>
            </Link>
          </div>
        </div>
      </AnimatedSection>
    </div>
  )
}
