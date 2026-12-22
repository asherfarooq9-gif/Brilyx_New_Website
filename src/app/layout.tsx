import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { Reveal } from "@/components/motion/Reveal"
import { site } from "@/content/site"
import { ORGANIZATION_ID, graph, organization } from "@/lib/seo"
import "./globals.css"

const inter = localFont({ src: "../fonts/inter.woff2", variable: "--font-inter", weight: "100 900", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "AI Automation Agency & AI Agent Development | BRILYX", template: "%s | BRILYX" },
  description: site.description,
  applicationName: "BRILYX",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
}

export const viewport: Viewport = { themeColor: "#000000" }

const siteJsonLd = graph(organization, { "@type": "WebSite", name: site.name, url: site.url, inLanguage: "en", publisher: { "@id": ORGANIZATION_ID } })

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <script type="application/ld+json">{siteJsonLd}</script>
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
