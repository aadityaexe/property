"use client"

import { ShieldCheck, Users, MapPin, Award } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { AnimatedSection, StaggerChildren, CountUp } from "@/components/animated"

const stats = [
  { label: "Properties Verified", value: 3200, suffix: "+", icon: ShieldCheck },
  { label: "Happy Customers", value: 12000, suffix: "+", icon: Users },
  { label: "Cities Covered", value: 15, suffix: "+", icon: MapPin },
  { label: "Expert Agents", value: 85, suffix: "+", icon: Award },
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
      <AnimatedSection variant="blur-in" className="mx-auto max-w-3xl text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground lg:text-4xl">About Bharat Bhoomi Solutions</h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
          {"We are India's 1st Verified Property Ecosystem, building trust in real estate through technology, on-ground verification, and legal expertise."}
        </p>
      </AnimatedSection>

      <StaggerChildren className="mt-8 sm:mt-12 grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4" variant="fade-up" staggerMs={120}>
        {stats.map((s) => (
          <Card key={s.label} className="card-hover rounded-2xl shadow-sm border-border/60 bg-white hover:shadow-lg transition-all duration-300">
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-transform duration-300 hover:scale-110">
                <s.icon className="h-6 w-6 text-primary" />
              </div>
              <CountUp end={s.value} suffix={s.suffix} className="text-2xl font-bold text-foreground" />
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </StaggerChildren>

      <div className="mt-12 sm:mt-16 grid gap-8 sm:gap-12 lg:grid-cols-2">
        <AnimatedSection variant="fade-right" delay={100}>
          <h2 className="mb-4 text-2xl font-bold text-foreground">Our Mission</h2>
          <p className="leading-relaxed text-muted-foreground">
            To make every property transaction in India transparent, verified, and hassle-free. We believe that trust is the foundation of real estate, and we bring technology and on-ground expertise to build that trust.
          </p>
        </AnimatedSection>
        <AnimatedSection variant="fade-left" delay={200}>
          <h2 className="mb-4 text-2xl font-bold text-foreground">Our Vision</h2>
          <p className="leading-relaxed text-muted-foreground">
            {"To become India's most trusted property platform where every land is verified, every transaction is transparent, and every customer feels confident about their investment."}
          </p>
        </AnimatedSection>
      </div>

      <div className="mt-12 sm:mt-16">
        <AnimatedSection className="mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Why Choose Us</h2>
        </AnimatedSection>
        <StaggerChildren className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3" variant="fade-up" staggerMs={150}>
          {[
            { title: "Verified Properties", desc: "Every property undergoes rigorous document and on-ground verification." },
            { title: "Expert Team", desc: "Certified surveyors, legal experts, and government liaison officers on our team." },
            { title: "End-to-End Support", desc: "From verification to registration, we support you at every step." },
          ].map((item) => (
            <Card key={item.title} className="card-hover rounded-2xl shadow-sm border-border/60 bg-white hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </StaggerChildren>
      </div>
    </div>
  )
}
