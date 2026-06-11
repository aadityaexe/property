"use client"

import Link from "next/link"
import { Landmark, FileText, ShieldCheck, FileCheck, Building2 } from "lucide-react"
import { AnimatedSection } from "@/components/animated"

export function ServicesBanner({ className = "" }: { className?: string }) {
  return (
    <AnimatedSection variant="fade-up" delay={100} className={`relative z-20 ${className}`}>
      <div className="mx-auto max-w-7xl rounded-xl bg-background shadow-sm border border-border overflow-hidden flex flex-col md:flex-row items-stretch">
        {/* Title Column */}
        <div className="bg-primary/5 p-6 md:p-8 flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-border/50 md:w-1/4 lg:w-1/5 shrink-0 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-4 text-white mb-4 shadow-lg shadow-primary/25 relative z-10 group-hover:scale-110 transition-transform duration-500">
            <Landmark className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-black text-foreground leading-tight mb-1.5 relative z-10">One Platform for All</h3>
          <p className="text-[11px] font-medium text-muted-foreground leading-snug relative z-10">Property Verification &<br/>Government Services</p>
        </div>
        
        {/* Services Grid */}
        <div className="flex-1 grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border/50">
          {[
            { title: "Mutation &\nRegistry", desc: "Hassle-free\nassistance", icon: FileText, color: "text-blue-500", hoverBg: "hover:bg-blue-500/5", link: "/services/government-services" },
            { title: "Land\nVerification", desc: "100% accurate\nrecords", icon: ShieldCheck, color: "text-emerald-500", hoverBg: "hover:bg-emerald-500/5", link: "/services/land-verification" },
            { title: "Document\nCheck", desc: "Complete legal\nsupport", icon: FileCheck, color: "text-amber-500", hoverBg: "hover:bg-amber-500/5", link: "/services/document-verification" },
            { title: "Government\nLiaison", desc: "We handle, you\nrelax", icon: Building2, color: "text-purple-500", hoverBg: "hover:bg-purple-500/5", link: "/services/government-services" }
          ].map((srv, i) => (
            <Link key={i} href={srv.link} className={`p-5 md:p-6 flex flex-col items-center justify-center text-center ${srv.hoverBg} transition-colors duration-300 group`}>
              <div className="mb-3 relative">
                <div className="absolute inset-0 bg-current opacity-10 rounded-xl blur-md scale-150 group-hover:scale-110 transition-transform duration-500"></div>
                <srv.icon className={`h-7 w-7 ${srv.color} relative z-10 group-hover:-translate-y-1 group-hover:scale-110 transition-all duration-300`} />
              </div>
              <p className="text-[13px] md:text-sm font-bold text-foreground whitespace-pre-line mb-1 group-hover:text-primary transition-colors">{srv.title}</p>
              <p className="text-[10px] md:text-[11px] font-medium text-muted-foreground whitespace-pre-line leading-tight">{srv.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </AnimatedSection>
  )
}
