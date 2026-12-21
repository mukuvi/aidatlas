# Architecture

AidAtlas is a multipage Next.js 16 App Router application deployed on Vercel.
It has no database and no login. The canonical URL is
https://getaidatlas.vercel.app.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Production home page with hero, sample preview, stats, feature cards, workflow panel, and CTA |
| `/compare` | Comparison workspace with onboarding, results, charts, cards, share, PDF report download, and scenario editor |
| `/how-it-works` | Methodology, GradBuddy API flow, metric explanations, and FAQ with FAQPage structured data |
| `/privacy` | Privacy, share link behavior, GradBuddy data flow, and limitations |
| `/api/*` | Plan proxy, college lookup, major lookup, and health check |

## Motion and UI system

- Framer Motion handles page transitions (`app/template.tsx`), hero and card
  reveals, animated bar widths, accordion and drawer springs, animated toasts,
  and count-up numbers.
- All motion respects `prefers-reduced-motion` through `useReducedMotion` and a
  global reduced-motion CSS rule.
- The visual system follows the AidAtlas logo with deep navy (#001548),
  electric blue (#018AF6), sky blue (#19B0FB), and sparing orange (#FD8002)
  accents. White and light blue-grey sections use subtle borders and shadows,
  self-hosted Inter typography, and a deep navy footer.
- The home hero uses an animated campus and globe GIF; the How it works and
  Privacy heroes use the other brand GIFs, the footer uses the earth horizon
  GIF, and the workflow and CTA panels use the dashboard artwork, all behind
  deep navy overlays for contrast.
- Lenis adds smooth scrolling on desktop and respects reduced motion.
- The home headline uses a masked word reveal rather than a typing effect.
- The home headline uses a typed text animation without a blinking cursor.
- The header opens a full-screen mobile menu that slides in from right to left.
- Numbers use tabular figures and `AnimatedNumber` count-up formatting.

## SEO and metadata

- Root metadata in `app/layout.tsx` sets title templates, description, keywords,
  canonical URL, Open Graph, Twitter card, icons, manifest, and robots rules.
- Each route exports its own title, description, canonical path, and Open Graph
  data.
- JSON-LD covers `WebSite` and `SoftwareApplication` globally and `FAQPage` on
  the How it works page.
- `app/sitemap.ts` lists all public pages.
- `app/robots.ts` allows crawling and points to the sitemap.
- `app/manifest.ts` and PNG icons derived from the provided logo provide install metadata.
- `public/og.png` is a 1200x630 social preview image.

## High-level flow

```mermaid
flowchart LR
  U[Student or counselor] -->|Profile and up to 4 offers| B[Browser UI]
  B -->|POST /api/plan| P[Next.js Route Handler]
  P -->|Validate with Zod| V[Request checks]
  V -->|Build GradBuddy person| G[GradBuddy Plan API]
  G -->|Plan, explanation, signed link| P
  P -->|Plan JSON| B
  B -->|Compare, rank, chart, insights| R[Results view]
  B -->|GET /api/colleges| C[College lookup proxy]
  C -->|Cached 24 hours in memory| G
  B -->|GET /api/colleges/:id/majors| M[Major lookup proxy]
  M -->|Cached 24 hours in memory| G
```

## Why Next.js route handlers

The browser never has to deal with GradBuddy CORS rules, and the API request
shape stays under our control. Input is validated with Zod before any upstream
call, and only the fields AidAtlas needs are forwarded. A small in-memory rate
limiter protects the upstream service from accidental loops or abuse.

## GradBuddy API integration details

1. `POST /api/plan` receives a student profile and one offer.
2. The route builds a `person` object with college IPEDS id, major CIP code,
   degree type, home state, housing, household income, family contribution,
   and student contribution.
3. It calls `POST https://plan.gradbuddy.io/v1/plan` with `fill_defaults: true`.
4. If the offer has outside scholarships, the route uses GradBuddy's documented
   rule: sending `scholarships` replaces the grant estimate. So AidAtlas first
   reads the estimated grant row from the initial answer, keeps that row, adds
   the student's outside awards, and calls the API again. This preserves the
   estimated aid and gives the student an accurate new plan.
5. The final `PlanAnswer` is returned to the browser. The server does not store
   the request or the plan.

## Comparison logic

`lib/compare.ts` is pure TypeScript. It extracts one consistent `PlanMetrics`
shape from each GradBuddy answer, including:

- total borrowed and total repaid
- lowest fixed monthly payment (from `lowest_fixed_payment`)
- GradBuddy's recommended first monthly payment
- estimated aid and net price per year
- debt-free year parsed from the explanation
- savings compared with paying only the minimum
- monthly budget gap for a `no-plan` result

`compareResults` awards badges. `buildInsights` creates the three takeaway
cards, prioritizing a no-plan warning when one exists.

## Client state

- No account and no server database.
- The latest scenario is stored in `localStorage` so a reload keeps the
  comparison.
- A share link stores a compact scenario compressed with LZ-string in `/compare?s=`. It
  includes the profile numbers so the receiver can rerun the same comparison.
  The UI warns about this when sharing.
- The Download PDF action uses jsPDF in the browser to generate a clean report
  with embedded Poppins fonts, the AidAtlas logo, comparison metrics, insights,
  and offer details. It does not include the page URL or browser headers.
- On `/compare`, the address bar is cleaned to `/compare` after loading the
  sample, local scenario, or shared scenario, so the long encoded URL is never
  left visible while copyable share links still preserve the scenario.
- Plan results are cached only in memory by request key. If one offer changes,
  unchanged offers do not need a new GradBuddy call.

## PDF reports

`lib/pdf.ts` runs client side with jsPDF. It embeds the Poppins regular and
semibold TTF files plus `public/logo-pdf.png`, draws the student profile,
offer comparison table, key insights, and offer details, and paginates only
when needed. The report does not include the page URL, and the browser print
stylesheet is also reduced to a clean white summary.

## Reliability and privacy

- Zod validation rejects extra fields and invalid ranges before upstream calls.
- Upstream 400, 413, 429, 500, 503, and timeout errors are mapped to clear JSON
  errors. `Retry-After` is preserved.
- Requests are rate limited per forwarded IP in memory (90 plan calls per
  minute, 180 lookup calls per minute).
- Response bodies are size checked before parsing.
- College and major lists are cached in memory for 24 hours.
- Security headers are set in `next.config.ts` (`X-Content-Type-Options`,
  `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Family income is used only to estimate aid and is never written to our
  server storage or logs.
