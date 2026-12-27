import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ScrollToTop } from "@/components/scroll-to-top"
import { FloatingWhatsapp } from "@/components/floating-whatsapp"
import db from "@/lib/db"
import { getBaseSchemas, safeJsonLd } from "@/lib/seo/schema"

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let logoUrl = null;
  let phone = "+91 98765 43210";
  try {
    const settings = await db.siteSettings.findFirst();
    logoUrl = settings?.logoUrl || null;
    if (settings?.phone) phone = settings.phone;
  } catch (error) {
    console.error("Error fetching site settings for logo:", error);
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://property-henna.vercel.app";

  return (
    <div className="flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(getBaseSchemas(siteUrl, logoUrl)) }} />
      <SiteHeader logoUrl={logoUrl} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ScrollToTop />
      <FloatingWhatsapp phone={phone} />
    </div>
  )
}
