export type SocialLink = {
  label: string
  href: string
  icon: "instagram" | "x"
}

const DEFAULT_SITE_URL = "https://www.brilyx.com"

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  return raw || DEFAULT_SITE_URL
}

export const site = {
  name: "BRILYX",
  url: resolveSiteUrl(),
  tagline: "Software that reads, answers and acts.",
  description:
    "BRILYX builds custom AI agents, automation, websites and apps for companies. Knowledge agents, support agents, voice agents and document AI, built around how you work.",
  email: "brilyx.0@gmail.com",
  whatsapp: { display: "+92 339 5224149", href: "https://wa.me/923395224149" },
  social: [
    { label: "brilyxofficial", href: "https://www.instagram.com/brilyxofficial/", icon: "instagram" },
  ] satisfies SocialLink[],
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
  ],
} as const
