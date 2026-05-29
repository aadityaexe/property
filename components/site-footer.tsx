import Link from "next/link"
import Image from "next/image"
import logo from "@/images/logo.jpeg"

const footerLinks = {
  Services: [
    { label: "Land Verification", href: "/services/land-verification" },
    { label: "Government Services", href: "/services/government-services" },
    { label: "Buy / Sell Property", href: "/services/buy-sell-property" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Refund Policy", href: "/refund" },
  ],
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 overflow-hidden items-center justify-center rounded-lg">
                <Image src={logo} alt="Raj Real Estate Logo" width={40} height={40} className="object-cover" />
              </div>
              <div>
                <span className="text-base font-bold text-foreground">Raj Real Estate</span>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {"India's 1st Verified Property Ecosystem. Trusted land verification, government services, and seamless property transactions."}
            </p>
          </div>
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="mb-3 text-sm font-semibold text-foreground">{category}</h4>
              <ul className="flex flex-col gap-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="link-underline inline-block text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-border pt-8 text-center">
          <p className="text-xs text-muted-foreground">
            {"© 2026 Raj Real Estate Solutions. All rights reserved."}
          </p>
        </div>
      </div>
    </footer>
  )
}
