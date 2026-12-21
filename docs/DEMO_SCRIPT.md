# Demo video script

Final length: 2 minutes 30 seconds.
Narrator: Kenyan male English voice (en-KE-ChilembaNeural), first person as James.
Required opening: state the division at the start.

## Narration

### 0:00 to 0:15 Opening

Hi, I'm James, and this is AidAtlas, my solo entry in the College+ division, the college and university division, of Cosmo Hacks 2026. Award letters show sticker prices, but families still cannot see the real monthly math.

### 0:15 to 0:30 Load the sample

AidAtlas is a multi page web app that turns up to four college offers into one clear side by side comparison, powered by the GradBuddy Plan API. I will load the built in sample: three Minnesota economics offers with the same student profile.

### 0:30 to 0:56 Read the results

Here is the result. Carleton has the highest sticker price, but after need based aid it leaves the least debt: nineteen thousand two hundred sixty five dollars, compared with twenty eight thousand seven hundred fifty two at Minnesota, and thirty two thousand three hundred three at Macalester. Carleton also has the lowest fixed monthly payment at two hundred twenty five dollars. Paying only minimums at Macalester would cost seventeen thousand three hundred fifteen dollars more.

### 0:57 to 1:11 Open the details

I can open any card to see GradBuddy's full explanation, a year by year cost table, and how the estimate was built. Every card also links to the signed GradBuddy plan, so students and counselors see the exact same numbers.

### 1:11 to 1:40 Test a scholarship scenario

Now I will test a real scenario. I will edit the University of Minnesota offer and add a five thousand dollar Rotary scholarship. Sending scholarships replaces GradBuddy's grant estimate, so AidAtlas first keeps the estimated aid row, then calls GradBuddy again with both awards. When I save, borrowing at Minnesota drops from twenty eight thousand seven hundred fifty two dollars to eight thousand seven hundred fifty two. The badges and insights update automatically.

### 1:40 to 2:11 Technical summary

Under the hood, AidAtlas uses Next.js, React, TypeScript, Zod, and Framer Motion across dedicated home, comparison, how it works, and privacy pages. Server routes proxy GradBuddy, cache college lists, limit request rates, and never store a profile. The compare address stays clean, and one click builds a professional PDF report. The app has forty eight unit and API tests, eight browser tests, and full SEO metadata, and runs on Vercel.

### 2:11 to 2:30 AI disclosure and close

AI tools helped me draft code, tests, and documentation, and I reviewed and tested all of it. No AI model runs in the product. AidAtlas gives students a fair, plain language way to compare offers before they commit. See the offer. See the plan.

## Visual outline

| Time | Screen |
| --- | --- |
| 0:00 | Production home page with typed headline, provided logo, preview panel, and navigation |
| 0:15 | Click "See a live sample", load `/compare` results |
| 0:30 | Compare chart tabs (Borrowed, Repaid, Monthly, Aid / yr), insights |
| 0:59 | Expand University of Minnesota card, show table and GradBuddy details |
| 1:12 | Edit offer, add Rotary Club scholarship, apply, save |
| 1:32 | Updated $8,752 result, chart, insights, badges |
| 1:40 | Edit plan drawer, offers tab, PDF report download, share button and toast |
| 2:11 | Updated offer card, insights, results overview |

## Final hosted video

- File: public/aidatlas-demo.mp4
- Length: 2:30
- YouTube channel: MUKUVI RECORDS
- YouTube (unlisted): https://youtu.be/jAzqeur92Pc
- Local hosted URL: https://getaidatlas.vercel.app/aidatlas-demo.mp4
- Devpost video field uses the YouTube link.
