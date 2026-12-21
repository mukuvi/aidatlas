import type { Metadata } from "next";
import { CompareWorkspace } from "@/components/CompareWorkspace";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Compare college offers",
  description:
    "Build a side-by-side college offer comparison with real GradBuddy loan plans. See borrowing, monthly payments, yearly aid, and debt-free dates.",
  alternates: { canonical: "/compare" },
  openGraph: {
    title: "Compare college offers | AidAtlas",
    description:
      "See the real cost behind up to four college offers with GradBuddy loan plans.",
    url: `${SITE_URL}/compare`,
  },
};

export default function ComparePage() {
  return <CompareWorkspace />;
}
