# Demo video script

Target length: 2 minutes 20 seconds to 2 minutes 40 seconds.
Required opening: state the division at the start.

## Narration

### 0:00 to 0:14 Opening

Hi, I'm James, and this is AidAtlas, my solo entry in the College+ division, the college and university division, of Cosmo Hacks 2026. Award letters show sticker prices, but families still cannot see the real monthly math.

### 0:14 to 0:36 Load the sample

AidAtlas fixes that. It turns up to four college offers into one clear side-by-side comparison, powered by the GradBuddy Plan API. I will load the built-in sample: three Minnesota economics offers with the same student profile.

### 0:36 to 1:05 Read the results

Here is the result. Carleton has the highest sticker price, but after need-based aid it leaves the least debt: nineteen thousand two hundred sixty-five dollars, compared with twenty-eight thousand seven hundred fifty-two at the University of Minnesota and thirty-two thousand three hundred three at Macalester. The chart compares borrowed, repaid, monthly payment, and yearly aid. Carleton also wins the lowest fixed monthly payment at two hundred twenty-five dollars. Paying only minimums at Macalester would cost seventeen thousand three hundred fifteen dollars more.

### 1:05 to 1:26 Open the details

I can open any card to see GradBuddy's full explanation, a year-by-year cost table, and how the estimate was built. Every card also links to the signed GradBuddy plan, so students and counselors see the exact same numbers.

### 1:26 to 1:56 Test a scholarship scenario

Now I will test a real scenario. I will edit the University of Minnesota offer and add a five-thousand-dollar Rotary scholarship. The API documents that sending scholarships replaces GradBuddy's grant estimate, so AidAtlas first keeps the estimated aid row, then calls GradBuddy a second time with both awards. When I save, borrowing at Minnesota drops from twenty-eight thousand seven hundred fifty-two dollars to eight thousand seven hundred fifty-two dollars. The badges and insights update automatically.

### 1:56 to 2:16 Technical summary

Under the hood, AidAtlas uses Next.js, React, TypeScript, and Zod validation. Server routes proxy GradBuddy, cache college lists, limit request rates, and never store a profile. The app has forty-eight unit and API tests plus six Playwright browser tests, and it runs on Vercel.

### 2:16 to 2:30 AI disclosure and close

AI tools helped me draft code, tests, and documentation, and I reviewed and tested all of it. No AI model runs in the product. AidAtlas gives students a fair, plain-language way to compare offers before they commit. See the offer. See the plan.

## Visual outline

| Time | Screen |
| --- | --- |
| 0:00 | Landing page hero with title and preview card |
| 0:14 | Click "See a live sample" |
| 0:36 | Results page, total borrowed chart, badges, insights |
| 0:50 | Switch chart tabs to Monthly and Aid / yr |
| 1:05 | Expand the University of Minnesota card, show year table |
| 1:26 | Click Edit offer, add Rotary Club scholarship |
| 1:42 | Apply changes, save comparison, show updated $8,752 |
| 1:56 | Open setup drawer briefly, show profile and share button |
| 2:16 | Return to results, end on title card |

## Recording notes

- Record at 1440 by 900 or 1920 by 1080.
- Keep the division sentence in the first fifteen seconds.
- Show real interactions and real GradBuddy plans, not slides.
- Keep the final cut between 2:00 and 3:00.
- Upload the finished video and add the URL to the Devpost form.

## Final hosted video

- File: public/aidatlas-demo.mp4
- Length: 2:39
- Local hosted URL: https://aidatlas-seven.vercel.app/aidatlas-demo.mp4
- YouTube (unlisted): https://youtu.be/Fy2gcDSFJxk
- Devpost video field uses the YouTube link.
