export default function RefundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
      <h1 className="text-3xl font-bold text-foreground">Refund Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: February 2026</p>
      <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">1. Refund Eligibility</h2>
          <p>Refunds are available for services that have not yet been initiated. Once verification or government service processing has begun, refunds are processed on a case-by-case basis.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">2. Refund Timeline</h2>
          <p>Approved refunds are processed within 7-10 business days. The amount will be credited to the original payment method.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">3. Non-Refundable Items</h2>
          <p>Completed verification reports, government filing fees, and consultation charges are non-refundable.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">4. How to Request</h2>
          <p>To request a refund, email refunds@rajrealestate.com with your transaction ID and reason for refund.</p>
        </section>
      </div>
    </div>
  )
}
