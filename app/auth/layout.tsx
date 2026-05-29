import Link from "next/link"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12">
        {/* Decorative animated circles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-16 -top-16 h-64 w-64 animate-float rounded-full bg-primary-foreground/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 animate-float rounded-full bg-primary-foreground/5 blur-3xl" style={{ animationDelay: "1.5s" }} />
        </div>

        <Link href="/" className="relative z-10 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/20 transition-transform duration-300 hover:scale-105">
            <span className="text-sm font-bold text-primary-foreground">R</span>
          </div>
          <span className="text-lg font-bold text-primary-foreground">Raj Real Estate Solutions</span>
        </Link>
        <div className="relative z-10">
          <h2 className="text-balance text-3xl font-bold text-primary-foreground">
            {"India's 1st Verified Property Ecosystem"}
          </h2>
          <p className="mt-4 max-w-md text-pretty text-primary-foreground/70">
            Trusted land verification, seamless government services, and transparent property transactions.
          </p>
        </div>
        <p className="relative z-10 text-sm text-primary-foreground/50">{"© 2026 Raj Real Estate Solutions"}</p>
      </div>

      {/* Right panel - form with entrance animation */}
      <div className="flex flex-1 flex-col items-center justify-center bg-background p-6 lg:p-12">
        <div className="w-full max-w-md animate-[fadeSlideUp_0.5s_ease-out_both]">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <span className="text-sm font-bold text-primary-foreground">R</span>
              </div>
              <span className="text-base font-bold text-foreground">Raj Real Estate</span>
            </Link>
          </div>
          {children}
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
