# Devpost submission copy

Status: submitted on Devpost. This file tracks the current copy for the AidAtlas
project, including the brand refresh, new screenshots, and new demo video.

Public project page: https://devpost.com/software/aidatlas-ojpwbt

## Project name

AidAtlas

## Elevator pitch

Compare up to four college offers and see real borrowing, monthly payments, and payoff dates with GradBuddy. A clear plan for students and counselors.

## Division

College+

## Team

James Ngandu (@mukuvi), solo. One team member, same division.

## "Try it out" links

- Live demo: https://getaidatlas.vercel.app
- Demo video, YouTube unlisted: https://youtu.be/jAzqeur92Pc
- Demo video, direct MP4: https://getaidatlas.vercel.app/aidatlas-demo.mp4
- GitHub repository: https://github.com/mukuvi/aidatlas
- GradBuddy API docs: https://uat.gradbuddy.io/developers
- Public Devpost page: https://devpost.com/software/aidatlas-ojpwbt

## Built with tags

Up to 25 tags, each 64 characters or fewer:

1. Next.js
2. React
3. TypeScript
4. Zod
5. Vercel
6. GradBuddy API
7. GradBuddy Plan API
8. Node.js
9. CSS
10. jsPDF
11. Inter
12. Poppins
13. Manrope
14. Framer Motion
15. Lenis
16. Vitest
17. Playwright
18. GitHub Actions
19. SEO

## Project story

**Live demo:** https://getaidatlas.vercel.app
**Demo video:** https://youtu.be/jAzqeur92Pc
**Code:** https://github.com/mukuvi/aidatlas

## Inspiration

College aid letters are hard to compare. One school offers a big grant, another has a lower sticker price, and a third needs private loans. Families can read the first-year numbers, but they rarely see the monthly payment, total interest, or how much paying only the minimum really costs.

I built AidAtlas for students, families, and the counselors who help them. The goal is one clear view of up to four offers, using the same student profile, so everyone can compare the real loan outcome before a deposit deadline arrives.

## What it does

AidAtlas turns up to four college and major offers into a side-by-side comparison of real plans from the GradBuddy Plan API.

- Build one student profile: home state, household income, family contribution, and student contribution.
- Search 5,900+ US colleges and load each school's degrees, housing options, and majors from GradBuddy.
- Add up to four offers and optionally add outside scholarships to any offer.
- See each plan's total borrowed, lowest fixed monthly payment, total repaid, yearly aid, and debt-free year.
- Compare offers with an accessible chart that switches between borrowed, repaid, monthly payment, and yearly aid.
- Read clear insights such as lowest borrowing, lowest monthly payment, where paying minimums costs more, and a warning when an offer has no workable plan.
- Open the signed GradBuddy plan for every offer.
- Share a comparison with a short compressed link, or download a clean one-page PDF report with the logo, comparison metrics, insights, and offer details. The address bar stays clean on /compare.

The product is a multi-page site with Home, Compare, How it works, and Privacy pages. It has a navy, electric blue, sky blue, and orange brand system matching the logo, full-height animated video heroes, smooth scrolling, per-letter headline motion, aligned comparison cards, a full-screen mobile menu, and a responsive compare workspace.

## How I built it

AidAtlas is a Next.js 16 App Router app written in TypeScript with React 19. Validation uses Zod. The visual system uses deep navy, electric blue, sky blue, and orange accents from the AidAtlas logo, with Inter body text, Manrope headings, an icon-free interface, and accessible charts and tables. Framer Motion powers page transitions, scroll reveals, a letter-by-letter headline reveal, animated numbers, chart bars, drawer springs, and toast notifications while respecting reduced motion. Lenis adds smooth scrolling. jsPDF generates the downloadable report with embedded Poppins fonts and the AidAtlas logo.

The server has four route handlers:

- POST /api/plan validates a student profile and one offer, builds a GradBuddy person object, calls POST https://plan.gradbuddy.io/v1/plan, and returns the GradBuddy plan.
- GET /api/colleges proxies and caches the GradBuddy college list, then filters and ranks search results.
- GET /api/colleges/[unitId]/majors loads majors for a college and degree type.
- GET /api/health checks the app and GradBuddy health.

The browser stores the current scenario in localStorage and can encode it in a share URL under /compare. Share links use a compact scenario format compressed with LZ-string, which keeps links much shorter, and the visible /compare address is cleaned after loading. There is no database and no login. Plan results are cached in memory by request key so editing one offer does not recalculate the others.

The site also includes SEO metadata, canonical URLs, Open Graph and Twitter cards, a 1200x630 social image, JSON-LD structured data, a sitemap, robots rules, a web manifest, and PNG favicons built from the provided logo.

## How the GradBuddy API is used

GradBuddy is the core planning engine. AidAtlas adds multi-offer comparison, scenario editing, transparent estimate labels, and presentation on top of it.

One detail mattered a lot. GradBuddy's docs explain that sending a scholarships array replaces its estimated grant. If a student added a $5,000 outside scholarship and AidAtlas simply passed that array, the estimated aid would disappear and the new plan would be wrong. Instead, when outside scholarships exist, AidAtlas first reads the estimate, copies the Estimated Financial Aid & Scholarships row from the first answer, and calls GradBuddy again with that row plus the student's awards. The result preserves the estimated grant and shows the accurate lower borrowing amount.

AidAtlas also uses GradBuddy's own explanation text, estimate metadata, signed plan link, and error metadata including Retry-After and closest valid values.

## Challenges

- Making four asynchronous plan requests feel calm and clear instead of showing a wall of spinners.
- Preserving GradBuddy's estimated grant when adding outside scholarships.
- Handling no-plan results honestly instead of displaying fake zeros.
- Keeping family income and profile data out of server storage while still allowing shareable comparisons.
- Building a multipage experience with smooth motion that still stays fast, accessible, readable on phones, and easy to hand to counselors as a clean PDF.
- Validating inputs and limiting request rates without making the experience feel heavy.

## What I learned

- The monthly payment number students care about is different from the aggressive recommended payoff payment. Showing both the lowest fixed monthly payment and GradBuddy's recommendation gives a more honest picture.
- API docs details matter. The scholarship replacement rule changes the result significantly.
- Clear loading, error, and no-plan states are part of the product, not edge cases.
- Testing the API proxy with mocked GradBuddy responses and testing the browser flows separately made debugging much faster.
- Motion works best when it supports hierarchy: page fades, staggered cards, animated bars, count-up numbers, and quiet toasts.

## What's next

- Save multiple named scenarios in the browser for a student to revisit.
- Add a side-by-side award letter checklist for counselors.
- Add saved report history for comparing award letters over time.
- Add a comparison of in-state and out-of-state housing scenarios in one view.
- Add a counselor mode with a simpler read-only share page.

## AI use disclosure

AI tools are allowed at Cosmo Hacks. An AI coding assistant helped draft code, propose architecture, write tests, and edit documentation. I directed the product decisions, reviewed the code, and verified the behavior with tests and live checks. No large language model runs in AidAtlas at runtime: GradBuddy solves the plan and AidAtlas's comparison logic is deterministic TypeScript. Full disclosure is in docs/AI_USE.md in the repository.

## Team and division

Solo entry by James Ngandu (@mukuvi), competing in the College+ division. All work was completed during the official Cosmo Hacks 2026 build window.

## Submission checklist

- [x] Project name: AidAtlas
- [x] Elevator pitch: 150 characters
- [x] Thumbnail: public/screenshots/thumbnail.png, 3:2 ratio, updated to the branded UI with the new logo
- [x] Image gallery: updated comparison, editor, and mobile screenshots
- [x] Built with tags added, including Framer Motion, Lenis, and SEO
- [x] Try it out links: live demo, YouTube video, and GitHub
- [x] Video demo: 2:30, Kenyan male narrator, states College+ division in first 15 seconds
- [x] Public GitHub repository linked
- [x] Division selected: College+
- [x] Teammates confirmed: solo, James Ngandu
- [x] Terms and Official Rules checked
- [ ] Workshop attendance forms and recording takeaways submitted before the deadline
- [x] Live links tested after submission
