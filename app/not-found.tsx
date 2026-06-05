import Link from "next/link"
import { Home, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
        <span className="text-4xl font-black text-primary">404</span>
      </div>
      <h1 className="text-3xl font-bold text-foreground">Page Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
        The page you&apos;re looking for doesn&apos;t exist or has been moved. Check the URL or go back to safety.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button className="gap-2">
            <Home className="h-4 w-4" />
            Go to Homepage
          </Button>
        </Link>
        <Link href="/properties">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Browse Properties
          </Button>
        </Link>
      </div>
    </div>
  )
}
