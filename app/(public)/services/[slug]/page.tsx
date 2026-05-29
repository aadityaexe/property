import "./service-detail.css"
import Link from "next/link"
import { ArrowLeft, CheckCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { services, govtServices, formatINR } from "@/lib/data"

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = services.find((s) => s.id === slug)

  if (!service) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center lg:px-8">
        <h1 className="text-2xl font-bold text-foreground">Service Not Found</h1>
        <Link href="/"><Button className="mt-4">Go Home</Button></Link>
      </div>
    )
  }

  const isGovt = slug === "government-services"

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Link href="/" className="group mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to home
      </Link>

      <div className="mb-12 animate-[fadeSlideUp_0.5s_ease-out_both]">
        <h1 className="text-3xl font-bold text-foreground lg:text-4xl">{service.title}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{service.description}</p>
      </div>

      {/* Features */}
      <div className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-foreground">{"What's Included"}</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {service.features.map((feature, idx) => (
            <div
              key={feature}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-[fadeSlideUp_0.4s_ease-out_both]"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
              <span className="text-sm font-medium text-foreground">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Government Services Grid */}
      {isGovt && (
        <div className="mb-12">
          <h2 className="mb-6 text-xl font-semibold text-foreground">Available Services</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {govtServices.map((gs, idx) => (
              <Card key={gs.id} className="card-hover h-full animate-[fadeSlideUp_0.4s_ease-out_both]" style={{ animationDelay: `${idx * 80}ms` }}>
                <CardHeader>
                  <CardTitle className="text-base">{gs.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">{gs.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-primary">{formatINR(gs.fee)}</span>
                    <span className="text-xs text-muted-foreground">{gs.timeline}</span>
                  </div>
                  <Link href="/auth/login">
                    <Button size="sm" className="mt-2 w-full gap-1">
                      Apply Now <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="rounded-xl bg-primary p-8 text-center lg:p-12">
        <h2 className="text-2xl font-bold text-primary-foreground">Get Started Today</h2>
        <p className="mx-auto mt-3 max-w-lg text-primary-foreground/80">
          Sign up to access our {service.title.toLowerCase()} services and get expert support.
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
    </div>
  )
}
