import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AidAtlas | Compare college offers with real plans",
  description:
    "Turn confusing college aid letters into a side-by-side comparison of what you will borrow, pay each month, and owe after graduation. Powered by the GradBuddy Plan API.",
  applicationName: "AidAtlas",
  keywords: [
    "college cost",
    "financial aid",
    "student loans",
    "GradBuddy",
    "hackathon",
  ],
  openGraph: {
    title: "AidAtlas | The college offer is real. The plan should be too.",
    description:
      "Compare up to four college offers and see real borrowing, monthly payments, and payoff dates with GradBuddy.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AidAtlas | Compare college offers with real plans",
    description:
      "See what each college offer really costs after aid, before you commit.",
  },
};

export const viewport: Viewport = {
  themeColor: "#123c33",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
