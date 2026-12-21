# AidAtlas

**The college offer is real. The plan should be too.**

AidAtlas helps students and families compare college aid offers by showing the real loan outcome of each choice. Instead of comparing sticker prices in a spreadsheet, you can see what you will actually borrow, pay each month, repay over time, and owe after graduation, side by side.

[Live demo](https://getaidatlas.vercel.app) · [Demo video](https://youtu.be/Ph6TiVXtl2M) · [Devpost](https://devpost.com/software/aidatlas-ojpwbt) · [Repository](https://github.com/mukuvi/cosmo-hacks-2026)

![AidAtlas home page](public/screenshots/thumbnail.png)

## The problem

Aid letters are difficult to compare. One college offers a large grant, another has a lower sticker price, and a third requires private loans. Families can see the first-year numbers, but they rarely see the monthly payment, total interest, or the real cost of paying only the minimum.

AidAtlas solves one focused problem: students cannot easily compare the real loan outcome of multiple college offers. It is built for students, families, and the counselors or mentors who guide them.

## What AidAtlas does

- Compare up to four college and major offers using one shared student profile: home state, household income, family contribution, and student contribution.
- Search 5,900+ US colleges and load degree types, housing options, and majors from the GradBuddy Plan API.
- See each offer's total borrowed, lowest fixed monthly payment, total repaid, yearly aid, and debt-free year.
- Read clear insights that highlight the lowest borrowing, the lowest monthly payment, where paying minimums costs more, and offers with no workable plan.
- Add outside scholarships while preserving GradBuddy's estimated grant, then recalculate only the changed offer.
- Open the signed GradBuddy plan for each offer so students, families, and counselors see the same numbers.
- Share a comparison link or download a clean PDF report with the AidAtlas logo, comparison metrics, key insights, and offer details.
- Use the app on any screen. The full-screen mobile menu, responsive comparison layout, and mobile setup drawer keep everything readable on phones.

## How it works

1. Enter your student profile once. Every offer uses the same assumptions, so the comparison stays fair.
2. Add up to four offers. Search for a college, choose a degree and major, select housing, and add any outside scholarships.
3. Compare the plans. GradBuddy estimates costs, aid, salary, and loan repayment for each offer. AidAtlas turns the results into a clean side-by-side view with charts, insights, and a downloadable report.

![AidAtlas comparison results](public/screenshots/comparison.png)

## Built with the GradBuddy Plan API

GradBuddy does the financial planning work. AidAtlas adds the multi-offer comparison, clear estimate labels, scenario editing, and shareable reports.

| GradBuddy route | How AidAtlas uses it |
| --- | --- |
| `POST /v1/plan` | Builds one loan plan per offer from the student profile |
| `GET /v1/colleges` | Powers the searchable college picker and caches results for 24 hours |
| `GET /v1/colleges/{unit_id}/majors` | Loads majors for the selected college and degree |
| `GET /health` | Powers `/api/health` and confirms the service is ready |

The API base URL is `https://plan.gradbuddy.io`. AidAtlas sends validated fields only through its own server routes.

One API detail matters a lot. Sending an outside scholarship to GradBuddy replaces its estimated grant by default. When a student adds a scholarship, AidAtlas first gets the estimate, keeps GradBuddy's estimated aid row, and calls GradBuddy again with that estimate plus the student's awards. The grant estimate is preserved and the new plan is accurate.

GradBuddy docs: https://uat.gradbuddy.io/developers

## Screenshots

| Offer editor | Mobile |
| --- | --- |
| ![AidAtlas offer editor with an outside scholarship](public/screenshots/editor.png) | ![AidAtlas mobile landing page](public/screenshots/mobile-landing.png) |

## Design

AidAtlas uses the colors from its logo: deep navy, electric blue, sky blue, sparkling white, and orange accents used sparingly. Pages combine white and light blue-grey sections, Inter typography, clean editorial cards, subtle shadows, and a deep navy footer. Animated brand backdrops appear on the landing page, How it works, Privacy, and footer, with deep navy overlays for readable text. The landing headline reveals word by word, scrolling is smooth, and motion respects reduced-motion settings.

## Tech stack

- **Framework:** Next.js 16 App Router, React 19, TypeScript
- **Validation:** Zod
- **API routes:** `/api/plan`, `/api/colleges`, `/api/colleges/[unitId]/majors`, `/api/health`
- **Motion:** Framer Motion reveals and transitions, Lenis smooth scrolling
- **PDF reports:** jsPDF with embedded Poppins fonts
- **Fonts:** Inter for the site, Poppins for PDF reports
- **Testing:** 48 Vitest tests and 8 Playwright browser tests
- **Deployment:** Vercel with GitHub Actions

There is no database, no sign-up, and no runtime AI model. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full data flow and design decisions.

## Run locally

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/mukuvi/cosmo-hacks-2026.git
cd cosmo-hacks-2026
npm install
npm run dev
```

Open http://localhost:3000.

The app uses `https://plan.gradbuddy.io` by default. No `.env` file is needed. To point at another GradBuddy environment:

```bash
GRADBUDDY_API_URL=https://plan.gradbuddy.io
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production app |
| `npm run start` | Run the production build |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run unit, API, and component tests |
| `npm run test:e2e` | Run Playwright tests against a production build |
| `npm run smoke -- <url>` | Run live checks against a deployed instance |
| `npm run check` | Typecheck, test, and build |

## Privacy and limits

- AidAtlas has no server database. Your profile and plans stay in browser memory and `localStorage`.
- Requests go to GradBuddy only to build a plan. GradBuddy provides the cost, aid, salary, and loan estimates.
- Share links include the profile numbers needed to reopen a comparison, so only share them with people you trust.
- Estimates are for planning only and are not official financial aid offers. Confirm all costs, grants, scholarships, and loan terms with each college's financial aid office.
- Rate limiting runs in memory per server instance as a safety guard.

MIT licensed. GradBuddy API docs: https://uat.gradbuddy.io/developers
