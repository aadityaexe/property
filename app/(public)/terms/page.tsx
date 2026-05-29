export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
      <h1 className="text-3xl font-bold text-foreground">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: February 2026</p>
      <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>By accessing and using Raj Real Estate Solutions, you agree to be bound by these terms and conditions. If you do not agree, please do not use our services.</p>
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
          <p>Raj Real Estate Solutions acts as a facilitator. We are not liable for disputes between buyers and sellers, or for government service delays outside our control.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">5. Governing Law</h2>
          <p>These terms are governed by the laws of India. Disputes shall be subject to the jurisdiction of courts in Ranchi, Jharkhand.</p>
        </section>
      </div>
    </div>
  )
}
