# BRILYX website

Marketing site for BRILYX: AI agents, automation, websites and apps.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · CSS · GSAP (ScrollTrigger, SplitText) · Lenis · Zod · Resend · Vitest. The hero is hand-written WebGL2, with no 3D library.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (also type-checks)
npm run start        # serve the production build
npm run lint
npm run typecheck
npm test             # Vitest
```

Requires Node 20.19+ (developed on Node 24).

## Structure

```
src/content/              services.ts, projects.ts, approach.ts, site.ts  <- edit copy and data here
src/app/                  routes, globals.css, story.css, demos.css
src/components/story/     scroll-driven hero: shapes.ts (point targets), renderer.ts (WebGL), Story.tsx
src/components/demos/     one interactive demo per service
src/components/sections/  page sections
src/components/motion/    PageMotion (scroll motion), SmoothScroll, Curtain (page change)
src/fonts/                Mona Sans (SIL Open Font License)
```

**Add a service:** add a record to `services.ts` and point `demo` at a component in `components/demos/index.tsx`. The page, menu, footer, sitemap and contact form update themselves.

**Add a project:** add a record to `projects.ts` with an image in `public/images/projects/`.

## Motion

Sections opt in with `data-lines` (headings), `data-rise`, `data-track` (process line) and `data-card` (stacked work). With `prefers-reduced-motion`, the hero becomes a normal page, demos jump to their final state and nothing scrolls by itself. Without WebGL2 the hero shows the flat logo.

## Content rules

- Reference builds run on sample data and are labelled that way. Don't present them as client work.
- Demos use invented names and figures, marked "Sample data".

## Contact form

`POST /api/contact` validates with Zod (client and server), rejects header-injection in the name, has a honeypot field, a 12 KB body cap, and a per-IP in-memory rate limit (5 per 10 minutes, best-effort on serverless).

Delivery uses [Resend](https://resend.com). Set these (see `.env.example`):

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key |
| `CONTACT_TO_EMAIL` | Where enquiries are sent |
| `CONTACT_FROM_EMAIL` | Verified sender (default `onboarding@resend.dev` only delivers to your own Resend account email) |
| `NEXT_PUBLIC_SITE_URL` | Canonical/OG base URL |

If the first two are missing, the API returns `503 not_configured` and the form tells the visitor their message was **not** sent and shows the email/WhatsApp fallback. It never fakes success.

## Deploy (Vercel)

1. Push the repo and import it at vercel.com/new (framework auto-detected as Next.js, no config needed).
2. Add the environment variables above under Project Settings → Environment Variables.
3. Deploy, then add the `brilyx.com` domain under Settings → Domains.

Or with the CLI: `npm i -g vercel && vercel` (preview) / `vercel --prod`.

## Known limits

- The logo paths in `components/ui/logo-paths.ts` were traced from the supplied PNG. Swap in the designer's SVG if you have it.
- No analytics, cookie banner or privacy policy page is included.
- The in-memory rate limiter does not share state across serverless instances. Add Vercel Firewall/BotID or a shared store if the form is abused.
- Performance targets (LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms) are goals; no Lighthouse score has been measured yet. Run `npx lighthouse http://localhost:3000 --view` against `npm run start` once real images are in.
