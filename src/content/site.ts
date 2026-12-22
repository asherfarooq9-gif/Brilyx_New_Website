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
  tagline: "Work that runs itself.",
  description:
    "BRILYX is an AI automation agency and software house. We build AI agents, RAG knowledge assistants, voice agents, chatbots, websites and apps for companies.",
  email: "brilyx.0@gmail.com",
  whatsapp: { display: "+92 339 5224149", href: "https://wa.me/923395224149" },
  social: [
    { label: "brilyxofficial", href: "https://www.instagram.com/brilyxofficial/", icon: "instagram" },
  ] satisfies SocialLink[],
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Guides", href: "/guides" },
    { label: "About", href: "/about" },
  ],
} as const
