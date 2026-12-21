import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";

export const metadata: Metadata = {
  title: "AidAtlas | The college offer is real. The plan should be too.",
  description:
    "Compare up to four college aid offers side by side. See real borrowing, monthly payments, yearly aid, and payoff dates with GradBuddy. No account needed.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
