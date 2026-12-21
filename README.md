# AidAtlas

**The college offer is real. The plan should be too.**

AidAtlas turns confusing college aid offers into a side-by-side comparison of
what a student will actually borrow, pay each month, and owe after graduation.
Add up to four college and major offers, adjust outside scholarships, and see
real loan plans from the **GradBuddy Plan API** next to each other.

- **Live demo:** https://getaidatlas.vercel.app
- **Demo video (2:30):** https://youtu.be/Ph6TiVXtl2M
- **Devpost page:** https://devpost.com/software/aidatlas-ojpwbt
- **Repository:** https://github.com/mukuvi/cosmo-hacks-2026
- **Event:** Cosmo Hacks 2026, Tech for Student and Community Life
- **Division:** College+
- **Team:** James Ngandu ([@mukuvi](https://github.com/mukuvi)), solo
- **Built:** during the official Cosmo Hacks 2026 build window, starting
  December 21, 2026

![AidAtlas landing page](public/screenshots/thumbnail.png)

## The problem

Aid letters are hard to compare. One school offers a large grant, another has a
lower sticker price, and a third needs private loans. Families can compare the
first-year numbers, but they rarely see the monthly payment, the total repaid,
or how much paying only the minimum really costs.

AidAtlas solves one clear problem: **students cannot easily compare the real
loan outcome of multiple college offers.** It is built for students, families,
and the counselors or mentors who sit with them.

## What AidAtlas does

- **Compare up to four offers** with one shared student profile: home state,
  household income, family contribution, and student contribution.
- **Search 5,900+ US colleges** and load each school's degree types, housing
  options, and majors from the GradBuddy API.
- **Add outside scholarships** while keeping GradBuddy's estimated grant. The
  integration follows GradBuddy's documented rule for preserving the estimate.
- **See the real numbers side by side:** total borrowed, lowest fixed monthly
  payment, total repaid, yearly aid, and debt-free year.
- **Read automatic insights:** lowest borrowing, lowest monthly payment, where
  paying minimums costs more, and a clear warning when an offer has no workable
  plan.
- **Explore scenarios:** edit one offer, add a scholarship, and only the
  changed offer is recalculated.
- **Open the signed GradBuddy plan** for every offer, with the exact plan that
  matches the numbers in AidAtlas.
- **Share or download a report.** Share links encode the scenario in the URL
  while the visible `/compare` address stays clean. The Download PDF action
  builds a one or two page report with the AidAtlas logo, Poppins typography,
  comparison table, key insights, and offer details, and no browser URL.
- **Multi-page product site:** dedicated Home, Compare, How it works, and Privacy pages with a shared navigation and footer.
- **Smooth, accessible motion:** Framer Motion page transitions, scroll reveals, animated numbers, animated chart bars, drawer springs, and a toast notification system, all respecting reduced motion.
- **Premium brand presentation:** deep navy, electric blue, sky blue, and sparing orange accents match the logo. White and light blue-grey sections use Inter typography, an icon-free interface, subtle shadows, a deep navy footer, and a full-screen mobile menu that slides in from the right. The home hero uses an animated on-brand campus and globe GIF, with matching GIF backdrops on the How it works and Privacy heroes, the footer, and brand artwork in the workflow and CTA panels. Headlines use a masked word reveal instead of a typing effect, Lenis smooths desktop scrolling, and every section uses subtle scroll motion with reduced-motion support. Comparison cards are flat and editorial with no pill backgrounds or colored borders. The layout is responsive for phones, tablets, and desktops with metadata, Open Graph image, sitemap, robots rules, manifest, and structured data.

![AidAtlas comparison results](public/screenshots/comparison.png)

## How the GradBuddy API is used

AidAtlas is built around the GradBuddy Plan API, not as a wrapper that hides
it. The API does the hard financial work; AidAtlas adds the multi-offer
comparison, transparent estimate labels, scenario editing, and shareable
reports.

| GradBuddy route | How AidAtlas uses it |
| --- | --- |
| `POST /v1/plan` | Builds one plan per offer from the student profile |
| `GET /v1/colleges` | Powers the searchable college picker, cached for 24 hours |
| `GET /v1/colleges/{unit_id}/majors` | Loads majors for a selected college and degree |
| `GET /health` | Powers `/api/health` and proves the upstream service is ready |

The API base URL is `https://plan.gradbuddy.io`. No API key is required. AidAtlas
sends validated fields only. The two GradBuddy details that matter most in the
code are:

1. **Outside scholarships replace GradBuddy's grant estimate by default.**
   If a student adds a scholarship, AidAtlas first gets the estimate, copies
   the `Estimated Financial Aid & Scholarships` row from the response, and
   calls `POST /v1/plan` again with that row plus the student's awards. The
   estimated aid is preserved and the plan is recalculated accurately.
2. **GradBuddy returns a signed share link for each plan.** AidAtlas shows the
   GradBuddy explanation and sends students to that exact link, so the
   GradBuddy page and AidAtlas agree.

The GradBuddy docs are at https://uat.gradbuddy.io/developers.

## Screenshots

| Offer editor | Mobile |
| --- | --- |
| ![AidAtlas offer editor with outside scholarship](public/screenshots/editor.png) | ![AidAtlas mobile landing page](public/screenshots/mobile-landing.png) |

## Tech stack

- **Framework:** Next.js 16 App Router with multipage routes, React 19, TypeScript
- **Motion:** Framer Motion for page transitions, masked word reveals, animated values, chart bars, and toasts, plus Lenis smooth scrolling
- **Validation:** Zod strict request schemas
- **API proxy:** Next.js route handlers for `/api/plan`, `/api/colleges`,
  `/api/colleges/[unitId]/majors`, and `/api/health`
- **UI:** custom brand system using deep navy, electric blue, sky blue, and
  sparing orange accents, self-hosted Inter fonts on the site and Poppins for PDF reports, an icon-free interface,
  custom accessible charts and tables, and responsive layouts at every
  breakpoint
- **SEO:** metadata, canonical URLs, Open Graph and Twitter cards, JSON-LD,
  sitemap, robots, manifest, and generated icons
- **Tests:** 48 Vitest tests plus 8 Playwright browser tests
- **Hosting:** Vercel
- **CI:** GitHub Actions

No database, no login, and no runtime LLM. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the data flow and design
decisions.

## Run locally

Requires Node.js 20.9 or newer (Node 24 was used for development).

```bash
git clone https://github.com/mukuvi/cosmo-hacks-2026.git
cd cosmo-hacks-2026
npm install
npm run dev
```

Open http://localhost:3000.

Optional environment variable:

```bash
GRADBUDDY_API_URL=https://plan.gradbuddy.io
```

The default already points to the live GradBuddy Plan API. No `.env` file is
needed.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production app |
| `npm run start` | Run the production build |
| `npm run typecheck` | Run TypeScript with no emit |
| `npm test` | Run Vitest unit, API, and component tests |
| `npm run test:e2e` | Run Playwright browser tests against a production build |
| `npm run smoke -- <url>` | Run live checks against a deployed instance |
| `npm run check` | Typecheck, unit tests, then production build |

## Testing

The repository has three test layers:

- **Unit and component tests:** 48 tests across 6 files. They cover comparison
  math, badge and insight rules, schema validation, share-link round trips,
  rate limiting, API route behavior, loading and error states, and the
  accessible chart.
- **API route tests:** mock GradBuddy responses verify request construction,
  the two-call scholarship flow, error forwarding, 413 and 400 handling, and
  rate limiting. No real GradBuddy quota is used by the test suite.
- **Browser tests:** 8 Playwright tests verify the sample flow, clean compare URL, chart tabs,
  details disclosure, share links, editing an offer with an outside
  scholarship, building a comparison from scratch, retrying a failed solver
  call, a no-plan warning, PDF report download, multipage navigation,
  production copy, SEO routes, and mobile overflow.

Run them locally:

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Run the live smoke check against the deployment:

```bash
npm run smoke -- https://getaidatlas.vercel.app
```

The smoke check verifies the home page, `/api/health`, college search, major
lookup, and a real GradBuddy plan request.

## Privacy and limitations

- **No server storage.** AidAtlas does not have a database. Your profile and
  plans live in browser memory and `localStorage`.
- **GradBuddy privacy.** Requests are sent to GradBuddy only to build a plan.
  GradBuddy states that its service stores nothing and that family income is
  not included in its signed link.
- **Share links include profile numbers.** A share link encodes the scenario
  needed to reopen the comparison, including the profile inputs. Only share it
  with people you trust. The share toast and setup drawer say this in plain
  language.
- **Estimates, not official offers.** Costs, aid, salary, and loan plans come
  from GradBuddy estimates and are not official financial aid offers. Always
  confirm with each college's financial aid office.
- **In-memory rate limiting.** The rate limiter runs per server instance. It is
  a safety guard, not a global account system.

## AI use disclosure

AI tools are allowed at Cosmo Hacks, and the use is documented clearly. An AI
coding assistant helped draft code, propose architecture, write tests, and edit
documentation. James Ngandu directed the product and verified the work. No
large language model runs in AidAtlas at runtime: GradBuddy solves the plan and
AidAtlas's comparison logic is deterministic TypeScript.

Read the full disclosure in [docs/AI_USE.md](docs/AI_USE.md).

## Original work and credits

This project was built during the Cosmo Hacks 2026 build window and does not
reuse a previous hackathon project. Setup commits before the build window only
contained the event README and repository scaffold.

- GradBuddy Plan API: https://uat.gradbuddy.io/developers
- Cosmo Hacks 2026: https://cosmohacks.devpost.com/
- Open-source packages and fonts are credited in
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Repository map

```text
app/
  api/                 API route handlers and health check
  compare/             Dedicated comparison workspace page
  how-it-works/        Methodology, GradBuddy API, metric guide, FAQ
  privacy/             Privacy page
  page.tsx             Production home page
  layout.tsx           Root metadata, structured data, header, footer, toasts
  template.tsx         Framer Motion page transition
  sitemap.ts           XML sitemap
  robots.ts            robots.txt rules
  manifest.ts          Web app manifest
  icon.svg             App favicon and logo mark
components/
  SiteHeader.tsx       Glass navigation with animated active state and mobile menu
  SiteFooter.tsx       Production footer
  HomePage.tsx         Home hero, interactive preview, features, workflow, CTA
  CompareWorkspace.tsx Client state, plan requests, persistence, share links
  ComparisonView.tsx   Results layout and next steps
  MetricChart.tsx      Animated accessible comparison chart
  InsightCards.tsx     Generated takeaways
  OfferCard.tsx        Per-offer plan card, animated numbers, expandable details
  PlanDrawer.tsx       Animated profile and offer setup drawer
  OfferForm.tsx        College, major, housing, and scholarship editor
  CollegePicker.tsx    Debounced college search
  MajorPicker.tsx      Major search and school-data markers
  AnimatedNumber.tsx   Count-up metrics with reduced-motion support
  Reveal.tsx           Scroll reveal wrapper
  ToastProvider.tsx    Animated toast notifications
lib/
  compare.ts           Pure comparison metrics, badges, insights
  gradbuddy.ts         Server-side GradBuddy client and caches
  schemas.ts           Zod request and scenario schemas
  share.ts             URL-safe scenario encoding
  site.ts              Canonical site URL and SEO defaults
  rate-limit.ts        In-memory request guard
  sample.ts            Sample Minnesota comparison
public/
  og.png               1200x630 social preview image
  icon-192.png, icon-512.png, apple-touch-icon.png
  screenshots/         Devpost gallery and README images
  aidatlas-demo.mp4    Hosted demo video
tests/                 Vitest tests and fixtures
e2e/                   Playwright browser tests
docs/                  Architecture, AI disclosure, submission copy, demo script
scripts/smoke.mjs      Live deployment smoke test
```

## Cosmo Hacks 2026 submission links

- Devpost project: https://devpost.com/software/aidatlas-ojpwbt
- Devpost hackathon: https://cosmohacks.devpost.com/
- Event site: https://cosmohacks.com/
- Judging rubric: https://cosmohacks.com/judging.html
- Builder guide: https://cosmohacks.com/builder-guide.html
- GradBuddy API docs: https://uat.gradbuddy.io/developers

Submission copy, built-with tags, and the timed demo script are in
[docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md) and
[docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md).
