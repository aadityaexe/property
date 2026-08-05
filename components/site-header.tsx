"use client"

import Link from "next/link"
import Image from "next/image"
import logo from "@/public/logo.jpeg"
import { useState, useEffect } from "react"
import { Menu, X, ChevronDown, Plus, Phone, ShieldCheck, Landmark, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { NotificationsDropdown } from "@/components/notifications-dropdown"
import { Tip } from "@/components/ui/tip"

const navLinks = [
  { label: "Home", href: "/" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "Land Verification", href: "/services/land-verification", icon: ShieldCheck, desc: "14-point title check & physical survey" },
      { label: "Government Services", href: "/services/government-services", icon: Landmark, desc: "Mutation, Jamabandi, and Registry" },
      { label: "Buy / Sell Property", href: "/services/buy-sell-property", icon: Building2, desc: "Verified properties with zero disputes" },
    ],
  },
  { label: "Properties", href: "/properties" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
]

export function SiteHeader({ logoUrl }: { logoUrl?: string | null }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)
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
    <>
      <div className="fixed top-0 inset-x-0 z-[100] flex justify-center mt-4 px-4 sm:px-6 pointer-events-none transition-all duration-500">
        <header
          className="pointer-events-auto w-full max-w-7xl rounded-2xl transition-all duration-500 border relative"
        >
          <div className={cn(
            "absolute inset-0 rounded-2xl -z-10 transition-all duration-500",
            scrolled 
              ? "bg-background/80 backdrop-blur-2xl border-border/40 shadow-[0_8px_30px_rgba(0,0,0,0.08)]" 
              : "bg-background/60 backdrop-blur-xl border-border/10 shadow-sm"
          )} />
          <div className={cn("flex h-14 items-center justify-between transition-all duration-500", scrolled ? "py-1 px-4 sm:px-6" : "py-2 px-4 sm:px-6")}>
            <Link href="/" className="group flex items-center gap-3">
              <div className="flex h-10 w-[140px] shrink-0 items-center justify-start overflow-hidden">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt="Bharat Bhoomi Logo"
                    width={140}
                    height={40}
                    className="h-full w-full object-contain mix-blend-multiply dark:mix-blend-normal text-[10px] text-muted-foreground leading-tight"
                    priority
                  />
                ) : (
                  <Image
                    src={logo}
                    alt="Bharat Bhoomi Logo"
                    className="h-full w-full object-contain mix-blend-multiply dark:mix-blend-normal text-[10px] text-muted-foreground leading-tight"
                    priority
                  />
                )}
              </div>
            </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) =>
            link.children ? (
              <div key={link.label} className="relative group">
                <button className="relative flex items-center gap-1 px-3 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground">
                  {link.label}
                  <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
                  <span className="absolute inset-x-3 bottom-0 h-[2px] bg-primary origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 rounded-t-full"></span>
                </button>
                {/* Transparent bridge using pt-6 to prevent mouse leave on gap */}
                <div className="absolute left-1/2 -translate-x-1/2 top-full z-50 w-[380px] pt-6 origin-top opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  <div className="rounded-2xl border border-border/60 bg-background/95 backdrop-blur-xl p-3 shadow-2xl grid gap-1 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none"></div>
                    {link.children.map((child: any) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="group/menu relative flex items-start gap-4 rounded-xl p-3 transition-all duration-200 hover:bg-primary/5 z-10"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover/menu:bg-primary group-hover/menu:text-white shadow-sm">
                          <child.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-foreground group-hover/menu:text-primary transition-colors">{child.label}</div>
                          <div className="text-xs font-medium text-muted-foreground mt-1 line-clamp-1">{child.desc}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="relative px-3 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground group"
              >
                {link.label}
                <span className="absolute inset-x-3 bottom-0 h-[2px] bg-primary origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 rounded-t-full"></span>
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Request Call Back Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCallbackOpen(true)}
            tooltip="Request a callback from our expert team"
            className="hidden md:flex bg-primary/5 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 rounded-full px-4 sm:px-5 font-bold tracking-wide"
          >
            <Phone className="h-3.5 w-3.5 sm:mr-2" />
            <span className="hidden xl:inline">Request Call Back</span>
            <span className="hidden lg:inline xl:hidden">Call Back</span>
          </Button>

          {/* Add Property Button - visible on desktop */}
          <Link href={isAuthenticated ? `/dashboard/${user?.role}?action=add-property` : "/auth/login"} className="hidden lg:block relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-full blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
            <Button variant="default" size="sm" tooltip="List a new property for sale or rent" className="relative transition-all duration-300 hover:-translate-y-0.5 rounded-full px-4 sm:px-5 gap-1.5 font-bold shadow-none">
              <Plus className="h-4 w-4" /> 
              <span className="hidden xl:inline">Add Property</span>
              <span className="hidden lg:inline xl:hidden">Add</span>
            </Button>
          </Link>

          {/* Vertical Divider */}
          <div className="hidden sm:block w-px h-6 bg-border/60 mx-1"></div>

          {isAuthenticated ? (
            <div className="hidden lg:flex items-center gap-2">
              <NotificationsDropdown user={user} />
              <Link href={`/dashboard/${user?.role}`}>
                <Button variant="outline" size="sm" tooltip="Go to your user dashboard" className="transition-transform duration-200 hover:scale-[1.03] rounded-full px-4">Dashboard</Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout} tooltip="Sign out of your account" className="transition-transform duration-200 hover:scale-[1.03] rounded-full px-3 text-muted-foreground hover:text-destructive">Logout</Button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <Link href="/auth/login">
                <Button variant="ghost" size="sm" tooltip="Sign in to your account" className="transition-transform duration-200 hover:scale-[1.03] rounded-full px-4">Login</Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="sm" tooltip="Create a free account" className="transition-transform duration-200 hover:scale-[1.03] rounded-full px-5 shadow-sm">Get Started</Button>
              </Link>
            </div>
          )}

          {isAuthenticated && (
            <div className="flex lg:hidden items-center ml-2">
              <NotificationsDropdown user={user} />
            </div>
          )}
          <Tip label={mobileOpen ? "Close menu" : "Open menu"}>
            <button
              className="relative h-9 w-9 lg:hidden ml-2"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <Menu className={cn("absolute inset-0 m-auto h-5 w-5 transition-all duration-300", mobileOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100")} />
              <X className={cn("absolute inset-0 m-auto h-5 w-5 transition-all duration-300", mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0")} />
            </button>
          </Tip>
        </div>
          </div>

          {/* Mobile Nav - animated slide down */}
          <div
            className={cn(
              "absolute top-full left-0 right-0 mt-2 rounded-2xl border transition-all duration-300 ease-out lg:hidden overflow-hidden origin-top",
              mobileOpen 
                ? "max-h-[calc(100vh-6rem)] overflow-y-auto border-border/60 opacity-100 shadow-2xl bg-background/95 backdrop-blur-xl pb-4 scale-100" 
                : "max-h-0 border-transparent opacity-0 pointer-events-none pb-0 scale-95"
            )}
          >
            <nav className="flex flex-col gap-1 px-4 pt-4">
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
                  mobileServicesOpen ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"
                )}>
                  {link.children.map((child: any) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="flex items-center gap-3 rounded-md px-6 py-3 text-sm text-muted-foreground transition-all duration-150 hover:bg-secondary hover:text-foreground"
                      onClick={() => setMobileOpen(false)}
                    >
                      <child.icon className="h-4 w-4" />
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
      </header>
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
    </>
  )
}
