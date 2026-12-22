import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { SmoothScroll } from "@/components/motion/SmoothScroll"
import { World } from "@/components/world/World"
import { site } from "@/content/site"
import "./globals.css"

const display = localFont({ src: "../fonts/imbue.woff2", variable: "--font-display", weight: "100 900", display: "swap" })
const sans = localFont({ src: "../fonts/instrument-sans.woff2", variable: "--font-sans", weight: "400 700", display: "swap" })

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

export const viewport: Viewport = { themeColor: "#111c52" }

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

// Hides headings the 3D scene will draw, before first paint. World.tsx shows them again if the scene cannot start.
const GL_SCRIPT = `try{if(document.createElement("canvas").getContext("webgl2"))document.documentElement.classList.add("gl")}catch(e){}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} data-tone="night" suppressHydrationWarning>
      <head>
        <script>{GL_SCRIPT}</script>
      </head>
      <body>
        <script type="application/ld+json">{organizationJsonLd}</script>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <World />
        <SmoothScroll />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  )
}
