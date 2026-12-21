# AI use disclosure

Cosmo Hacks 2026 allows AI tools. This file explains exactly how AI was used
so judges, mentors, and future contributors can evaluate the work fairly.

## How AI was used

- An AI coding assistant (OpenCode using a DeepSeek model) helped draft code,
  propose architecture, write tests, debug build and test failures, and edit
  documentation.
- The project idea, product decisions, GradBuddy API integration choices, and
  final review were directed and verified by James Ngandu.
- AI output was reviewed, tested, and understood before it was kept. The test
  suite covers the API proxy, scholarship merging, comparison math, share-link
  validation, and the main browser flows.

## What AI does at runtime

- No large language model runs in AidAtlas at runtime.
- The runtime "plan" comes from the GradBuddy Plan API, which estimates costs,
  aid, and salary and solves a loan plan. AidAtlas adds deterministic
  comparison logic and plain-language templates on top of those numbers.
- The insights on the results page are generated from the GradBuddy numbers.
  They are not written by a live AI model.

## Outside material and libraries

- GradBuddy Plan API docs, OpenAPI spec, and live API:
  https://uat.gradbuddy.io/developers
- Next.js, React, Framer Motion, Zod, lucide-react, Vitest, Playwright,
  Testing Library, and jsdom, under their respective open-source licenses.
- DM Sans and Fraunces fonts from Google Fonts, under the SIL Open Font
  License 1.1.
- No previous hackathon project was reused. Work in this repository was built
  during the Cosmo Hacks 2026 build window, starting December 21, 2026.
