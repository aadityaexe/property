"use client"

import Link from "next/link"
import Image from "next/image"
import logo from "@/images/logo.jpeg"
import { useState, useEffect } from "react"
import { Menu, X, ChevronDown, Plus, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

const navLinks = [
  { label: "Home", href: "/" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "Land Verification", href: "/services/land-verification" },
      { label: "Government Services", href: "/services/government-services" },
      { label: "Buy / Sell Property", href: "/services/buy-sell-property" },
    ],
  },
  { label: "Properties", href: "/properties" },
  { label: "Rent", href: "/rent" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
]

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [callbackOpen, setCallbackOpen] = useState(false)
  const [callbackLoading, setCallbackLoading] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()

  const handleCallbackSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setCallbackLoading(true)
    const formData = new FormData(e.currentTarget)
    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          phone: formData.get('phone'),
          email: formData.get('email'),
          message: formData.get('message'),
          type: 'Callback'
        })
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success("Request sent successfully! We will call you back soon.")
        setCallbackOpen(false)
      } else {
        toast.error(json.message || "Failed to submit request")
      }
    } catch (err) {
      toast.error("An error occurred")
    } finally {
      setCallbackLoading(false)
    }
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) {
      setMobileServicesOpen(false)
    }
  }, [mobileOpen])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-card/95 backdrop-blur transition-all duration-300 supports-[backdrop-filter]:bg-card/80",
        scrolled ? "border-border shadow-sm" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-10 items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <Image
              src={logo}
              alt="Bharat Bhoomi Logo"
              className="h-full w-auto object-contain max-w-[140px]"
              priority
            />
          </div>
          <div className="hidden sm:flex flex-col justify-center leading-none">
            <span className="text-base font-bold text-foreground whitespace-nowrap leading-tight">Bharat Bhoomi</span>

          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) =>
            link.children ? (
              <div key={link.label} className="relative"
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
              >
                <button className="link-underline flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                  {link.label}
                  <ChevronDown className={cn("h-3 w-3 transition-transform duration-200", servicesOpen && "rotate-180")} />
                </button>
                <div className={cn(
                  "absolute left-0 top-full z-50 w-56 origin-top rounded-lg border border-border bg-card p-1 shadow-lg transition-all duration-200",
                  servicesOpen
                    ? "scale-100 opacity-100 translate-y-0"
                    : "pointer-events-none scale-95 opacity-0 -translate-y-2"
                )}>
                  {link.children.map((child, i) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="block rounded-md px-3 py-2 text-sm text-foreground transition-all duration-150 hover:bg-secondary hover:pl-4"
                      onClick={() => setServicesOpen(false)}
                      style={{ transitionDelay: servicesOpen ? `${i * 50}ms` : "0ms" }}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="link-underline rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          {/* Request Call Back Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCallbackOpen(true)}
            className="hidden md:flex bg-primary/5 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-[1.02] shadow-sm font-semibold tracking-wide"
          >
            <Phone className="h-3.5 w-3.5 mr-1.5" />
            Request Call Back
          </Button>

          {/* Add Property Button - visible on desktop */}
          <Link href={isAuthenticated ? `/dashboard/${user?.role}?action=add-property` : "/auth/login"} className="hidden lg:block">
            <Button variant="default" size="sm" className="transition-transform duration-200 hover:scale-[1.03] gap-1">
              <Plus className="h-4 w-4" /> Add Property
            </Button>
          </Link>

          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link href={`/dashboard/${user?.role}`}>
                <Button variant="outline" size="sm" className="transition-transform duration-200 hover:scale-[1.03]">Dashboard</Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout} className="transition-transform duration-200 hover:scale-[1.03]">Logout</Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/auth/login">
                <Button variant="outline" size="sm" className="transition-transform duration-200 hover:scale-[1.03]">Login</Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="sm" className="transition-transform duration-200 hover:scale-[1.03]">Get Started</Button>
              </Link>
            </div>
          )}

          <button
            className="relative h-9 w-9 lg:hidden ml-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <Menu className={cn("absolute inset-0 m-auto h-5 w-5 transition-all duration-300", mobileOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100")} />
            <X className={cn("absolute inset-0 m-auto h-5 w-5 transition-all duration-300", mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0")} />
          </button>
        </div>
      </div>

      {/* Mobile Nav - animated slide down */}
      <div
        className={cn(
          "border-t transition-all duration-300 ease-out lg:hidden",
          mobileOpen ? "max-h-[calc(100vh-4rem)] overflow-y-auto border-border opacity-100 pb-4" : "max-h-0 overflow-hidden border-transparent opacity-0 pb-0"
        )}
      >
        <nav className="flex flex-col gap-1 bg-card px-4 pt-4">
          <Button
            size="sm"
            variant="outline"
            className="w-full mb-2 bg-primary/5 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 font-semibold tracking-wide shadow-sm"
            onClick={() => { setCallbackOpen(true); setMobileOpen(false); }}
          >
            <Phone className="h-3.5 w-3.5 mr-1.5" />
            Request Call Back
          </Button>

          <Link
            href={isAuthenticated ? `/dashboard/${user?.role}?action=add-property` : "/auth/login"}
            className="mb-2"
            onClick={() => setMobileOpen(false)}
          >
            <Button size="sm" className="w-full gap-1">
              <Plus className="h-4 w-4" /> Add Property
            </Button>
          </Link>

          {navLinks.map((link, idx) =>
            link.children ? (
              <div
                key={link.label}
                className="transition-all duration-300"
                style={{
                  transitionDelay: mobileOpen ? `${idx * 50}ms` : "0ms",
                  opacity: mobileOpen ? 1 : 0,
                  transform: mobileOpen ? "translateX(0)" : "translateX(-12px)",
                }}
              >
                <button 
                  className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary rounded-md"
                  onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                >
                  {link.label}
                  <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", mobileServicesOpen && "rotate-180")} />
                </button>
                <div className={cn(
                  "overflow-hidden transition-all duration-300",
                  mobileServicesOpen ? "max-h-48 opacity-100 mt-1" : "max-h-0 opacity-0"
                )}>
                  {link.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="block rounded-md px-6 py-2 text-sm text-muted-foreground transition-all duration-150 hover:bg-secondary hover:text-foreground"
                      onClick={() => setMobileOpen(false)}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-md px-3 py-2 text-sm font-medium text-foreground transition-all duration-300 hover:bg-secondary"
                onClick={() => setMobileOpen(false)}
                style={{
                  transitionDelay: mobileOpen ? `${idx * 50}ms` : "0ms",
                  opacity: mobileOpen ? 1 : 0,
                  transform: mobileOpen ? "translateX(0)" : "translateX(-12px)",
                }}
              >
                {link.label}
              </Link>
            )
          )}

          <div className="mt-4 flex flex-col gap-2 border-t pt-4"
            style={{
              transitionDelay: mobileOpen ? `${navLinks.length * 50}ms` : "0ms",
              opacity: mobileOpen ? 1 : 0,
            }}>
            {isAuthenticated ? (
              <>
                <Link href={`/dashboard/${user?.role}`} onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">Dashboard</Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => { logout(); setMobileOpen(false); }} className="w-full">Logout</Button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">Login</Button>
                </Link>
                <Link href="/auth/signup" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>

      <Dialog open={callbackOpen} onOpenChange={setCallbackOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request a Call Back</DialogTitle>
            <DialogDescription>
              Leave your details and our team will get back to you shortly.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCallbackSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input id="name" name="name" required placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" name="phone" required placeholder="+91 9876543210" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address (Optional)</Label>
              <Input id="email" name="email" type="email" placeholder="john@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message / Interest (Optional)</Label>
              <textarea
                id="message"
                name="message"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="I am looking to buy a property..."
              />
            </div>
            <Button type="submit" className="w-full" disabled={callbackLoading}>
              {callbackLoading ? "Submitting..." : "Submit Request"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  )
}
