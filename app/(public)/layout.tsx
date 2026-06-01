import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ScrollToTop } from "@/components/scroll-to-top"
import db from "@/lib/db"

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // Fetch site settings to get dynamic logo if available
  const rawResult = await db.$runCommandRaw({
    find: "SiteSettings",
    limit: 1
  }) as any;
  const settings = rawResult?.cursor?.firstBatch?.[0];
  const logoUrl = settings?.logoUrl || null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader logoUrl={logoUrl} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ScrollToTop />
    </div>
  )
}
