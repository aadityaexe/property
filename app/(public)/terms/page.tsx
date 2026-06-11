export default function TermsPage() {
  return (
    <>
      <section className="relative py-16 sm:py-24 overflow-hidden bg-primary/5">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0050350a_1px,transparent_1px),linear-gradient(to_bottom,#0050350a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        <div className="mx-auto max-w-3xl px-4 lg:px-8 relative z-10 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-foreground tracking-tight mb-4">Terms of Service</h1>
          <p className="text-base sm:text-lg text-muted-foreground font-medium">Last updated: February 2026</p>
        </div>
      </section>
      
      <div className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
        <div className="flex flex-col gap-8 text-base leading-relaxed text-muted-foreground font-medium">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>By accessing and using Bharat Bhoomi Solutions, you agree to be bound by these terms and conditions. If you do not agree, please do not use our services.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">2. Services</h2>
          <p>We provide land verification, government services facilitation, and property transaction support. Our verification reports are based on available information and on-ground surveys at the time of verification.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">3. User Responsibilities</h2>
          <p>Users must provide accurate information and genuine documents. Any misrepresentation may result in account suspension and legal action.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">4. Limitation of Liability</h2>
          <p>Bharat Bhoomi Solutions acts as a facilitator. We are not liable for disputes between buyers and sellers, or for government service delays outside our control.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">5. Governing Law</h2>
          <p>These terms are governed by the laws of India. Disputes shall be subject to the jurisdiction of courts in Ranchi, Jharkhand.</p>
        </section>
      </div>
    </div>
    </>
  )
}
