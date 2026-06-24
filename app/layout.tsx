import type { Metadata, Viewport } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/lib/auth-context'
import { SmoothScroll } from '@/components/smooth-scroll'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" })

export const metadata: Metadata = {
  title: {
    default: "Bharat Bhoomi Solutions - India's 1st Verified Property Ecosystem",
    template: "%s | Bharat Bhoomi"
  },
  description: "Trusted land verification, government services, and seamless property transactions in India. Get your property verified by certified experts.",
  keywords: ["real estate", "land verification", "property", "India", "Jharkhand", "government services", "mutation", "registry"],
  authors: [{ name: "Bharat Bhoomi" }],
  creator: "Bharat Bhoomi",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://property-henna.vercel.app",
    title: "Bharat Bhoomi Solutions",
    description: "India's 1st Verified Property Ecosystem",
    siteName: "Bharat Bhoomi",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bharat Bhoomi Solutions",
    description: "India's 1st Verified Property Ecosystem",
  },
}

export const viewport: Viewport = {
  themeColor: "#1a7a4f",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <SmoothScroll>
          <AuthProvider>
            {children}
          </AuthProvider>
          <Toaster position="bottom-right" richColors />
        </SmoothScroll>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
