import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ScrollToTop } from "@/components/scroll-to-top"
import db from "@/lib/db"

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let logoUrl = null;
  try {
    const settings = await db.siteSettings.findFirst();
    logoUrl = settings?.logoUrl || null;
  } catch (error) {
    console.error("Error fetching site settings for logo:", error);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader logoUrl={logoUrl} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ScrollToTop />
    </div>
  )
}
