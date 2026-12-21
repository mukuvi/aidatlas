import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ToastProvider } from "@/components/ToastProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AidAtlas | College offers, turned into real loan plans",
    template: "%s | AidAtlas",
  },
  applicationName: SITE_NAME,
  description: SITE_DESCRIPTION,
  authors: [{ name: "James Ngandu", url: "https://github.com/mukuvi" }],
  creator: "James Ngandu",
  publisher: "AidAtlas",
  keywords: [
    "college cost calculator",
    "college aid comparison",
    "student loan planner",
    "financial aid offer comparison",
    "college financing",
    "GradBuddy Plan API",
    "net price",
    "student loans",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "AidAtlas",
    title: "AidAtlas | The college offer is real. The plan should be too.",
    description:
      "Compare up to four college offers and see real borrowing, monthly payments, and payoff dates with GradBuddy.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "AidAtlas college offer comparison dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AidAtlas | College offers, turned into real loan plans",
    description:
      "Compare college aid offers side by side with real GradBuddy loan plans.",
    images: ["/og.png"],
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "256x256" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "education",
};

export const viewport: Viewport = {
  themeColor: "#001548",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "AidAtlas",
        description:
          "Compare college aid offers side by side with real loan plans.",
        inLanguage: "en-US",
      },
      {
        "@type": "SoftwareApplication",
        name: "AidAtlas",
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        url: SITE_URL,
        description:
          "Compare up to four college offers and see real borrowing, monthly payments, and payoff dates with GradBuddy.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Compare up to four college offers",
          "GradBuddy Plan API loan plans",
          "Outside scholarship scenarios",
          "Shareable comparison links",
          "Accessible charts and PDF reports",
        ],
      },
    ],
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SmoothScroll />
        <ToastProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
