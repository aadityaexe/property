import { MapPin, Briefcase, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const openings = [
  { title: "Field Surveyor", location: "Ranchi, Jharkhand", type: "Full-time", department: "Verification" },
  { title: "Legal Associate", location: "Ranchi, Jharkhand", type: "Full-time", department: "Legal" },
  { title: "Business Development Executive", location: "Multiple Cities", type: "Full-time", department: "Sales" },
  { title: "Customer Support Executive", location: "Remote", type: "Full-time", department: "Support" },
  { title: "Government Liaison Officer", location: "Jharkhand", type: "Contract", department: "Government Services" },
]

export default function CareersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold text-foreground">Careers at Bharat Bhoomi</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {"Join India's most innovative real estate platform and make property transactions trustworthy."}
        </p>
      </div>

      <div className="mt-12 grid gap-4">
        {openings.map((job, i) => (
          <Card key={i} className="group transition-shadow hover:shadow-md">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-foreground">{job.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{job.type}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{job.department}</Badge>
                <Button size="sm" variant="outline" className="gap-1" asChild>
                  <Link href="/contact">
                    Apply <ArrowRight className="h-3 w-3" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
