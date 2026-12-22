# BRILYX website

Marketing site for BRILYX: AI agents, automation, websites and apps.

**Idea:** quiet pages, one material. Everything is black, white and silver, and the BRILYX mark floats as liquid chrome. Motion is a soft fade, never a trick with letters.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · CSS · three.js with custom shaders · Zod · Resend · Vitest.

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
src/app/                  routes, globals.css, sections.css, demos.css
src/components/stage/     the chrome objects: shaders.ts (studio light, metal, mercury floor), objects.ts, engine.ts, Stage.tsx
src/components/demos/     one interactive demo per service
src/components/sections/  Highlights (demo reel), Metal (pinned scene), Bento, WorkCards, Coverflow and the rest
src/components/motion/    Reveal (the fade)
src/fonts/                Inter (SIL Open Font License)
```

**Add a service:** add a record to `services.ts` and point `demo` at a component in `components/demos/index.tsx`. The page, menu, footer, sitemap and contact form update themselves.

**Add a project:** add a record to `projects.ts` with an image in `public/images/projects/`.

## Motion and metal

Add `data-fade` to an element and it comes softly into focus the first time it is seen. Without JavaScript, or with `prefers-reduced-motion`, everything is simply visible.

`<Stage scenes={["hero"]} />` shows a chrome scene from `components/stage/scenes.ts`. Every scene has a still picture underneath, then:

- **Phones** (tall screens) play a 6-second film, which the phone decodes in hardware.
- **Computers with a graphics chip** draw it live. It pauses off the screen, lowers its own resolution when frames are slow, and goes back to the picture if that isn't enough.
- **Reduced motion, data saver or no graphics chip:** the picture stays.

After changing a scene or the logo, run `node scripts/render-stage.mjs` to redraw the files in `public/stage` (setup is explained in the script).

Keep it fast: no CSS blur on phones, no animated gradients, and nothing on the first screen may start invisible.

On Apple devices the text uses the system font. Everywhere else it uses Inter.

## Search

- `lib/seo.ts`: `pageMeta()` gives each page its title, description, address and share card. It also holds the company details for structured data.
- `content/service-seo.ts`: heading, title, description, questions and related services for each service.
- `content/guides.ts`: the guides. Add a record and the page, links and sitemap follow. Update `updated` only when the text really changes.
- `npm test` checks title and description lengths and that none repeat.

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
- Performance targets (LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms) are goals; local Lighthouse runs (mobile, December 2026) scored 97 to 100 for speed. Field data from real visitors is still missing. Run `npx lighthouse http://localhost:3000 --view` against `npm run start` once real images are in.
