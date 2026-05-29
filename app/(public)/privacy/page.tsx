export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
      <h1 className="text-3xl font-bold text-foreground">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: February 2026</p>
      <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">1. Information We Collect</h2>
          <p>We collect personal information such as your name, email address, phone number, and property details when you use our services. We also collect usage data through cookies and analytics tools.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">2. How We Use Your Information</h2>
          <p>Your information is used to provide and improve our services, facilitate property transactions, conduct verifications, and communicate with you about your account and our services.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">3. Data Security</h2>
          <p>We implement industry-standard security measures to protect your personal data. All documents are stored in encrypted vaults with role-based access controls.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">4. Third-Party Sharing</h2>
          <p>We do not sell your personal information. We may share data with verified agents, legal partners, and government bodies as necessary to complete your requested services.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">5. Contact Us</h2>
          <p>For privacy-related inquiries, email us at privacy@rajrealestate.com or call +91 98765 43210.</p>
        </section>
      </div>
    </div>
  )
}
