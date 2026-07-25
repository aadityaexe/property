import Link from "next/link"
import Image from "next/image"
import logo from "@/public/logo.jpeg"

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
    <footer className="border-t border-primary/20 bg-[#002a1b] text-white relative">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 relative z-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 overflow-hidden items-center justify-center rounded-xl bg-white p-1">
                <Image src={logo} alt="Bharat Bhoomi Logo" width={48} height={48} className="object-contain" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white">Bharat Bhoomi</span>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-emerald-100/80 font-medium">
              {"India's 1st Verified Property Ecosystem. Trusted land verification, government services, and seamless property transactions."}
            </p>
            <div className="mt-4">
              <a 
                href="https://wa.me/919876543210?text=Hi%2C%20I%20have%20an%20inquiry%20regarding%20properties%20on%20Bharat%20Bhoomi."
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
              >
                💬 Chat on WhatsApp
              </a>
            </div>
          </div>
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="mb-5 text-base font-bold text-white tracking-wide uppercase">{category}</h4>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="link-underline inline-block text-sm font-medium text-emerald-100/70 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 border-t border-white/10 pt-8 text-center flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm font-medium text-emerald-100/60">
            {"© 2026 Bharat Bhoomi Solutions. All rights reserved."}
          </p>
          <div className="flex gap-4">
            {/* Social Icons would go here */}
          </div>
        </div>
      </div>
    </footer>
  )
}
