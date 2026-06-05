import type { Metadata, Viewport } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/lib/auth-context'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" })

export const metadata: Metadata = {
  title: {
    default: "Raj Real Estate Solutions - India's 1st Verified Property Ecosystem",
    template: "%s | Raj Real Estate"
  },
  description: "Trusted land verification, government services, and seamless property transactions in India. Get your property verified by certified experts.",
  keywords: ["real estate", "land verification", "property", "India", "Jharkhand", "government services", "mutation", "registry"],
  authors: [{ name: "Raj Real Estate" }],
  creator: "Raj Real Estate",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://rajrealestate.in",
    title: "Raj Real Estate Solutions",
    description: "India's 1st Verified Property Ecosystem",
    siteName: "Raj Real Estate",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raj Real Estate Solutions",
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
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster position="bottom-right" richColors />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
