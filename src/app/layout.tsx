import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { Reveal } from "@/components/motion/Reveal"
import { site } from "@/content/site"
import "./globals.css"

const inter = localFont({ src: "../fonts/inter.woff2", variable: "--font-inter", weight: "100 900", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "BRILYX | AI agents, automation, websites and apps", template: "%s | BRILYX" },
  description: site.description,
  applicationName: "BRILYX",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: "BRILYX",
    title: "BRILYX | AI agents, automation, websites and apps",
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "BRILYX | AI agents, automation, websites and apps", description: site.description },
}

export const viewport: Viewport = { themeColor: "#000000" }

const organizationJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  email: site.email,
  description: site.description,
  logo: `${site.url}/images/logos/brilyx-logo.png`,
  sameAs: site.social.map((item) => item.href),
})

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <script type="application/ld+json">{organizationJsonLd}</script>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  )
}
