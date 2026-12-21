import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Eye,
  FileLock2,
  Globe2,
  LockKeyhole,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy and trust",
  description:
    "How AidAtlas handles your college cost profile, what stays in your browser, how share links work, and what is sent to the GradBuddy Plan API.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy and trust | AidAtlas",
    description:
      "Your numbers stay in your browser. Learn what AidAtlas sends to GradBuddy and what it never stores.",
    url: `${SITE_URL}/privacy`,
  },
};

const privacyCards = [
  {
    icon: LockKeyhole,
    accent: "lime",
    title: "No account required",
    body: "AidAtlas does not ask for your name, email, phone number, or a password. Open the app and start comparing.",
  },
  {
    icon: Database,
    accent: "sky",
    title: "Nothing stored on our servers",
    body: "There is no database behind AidAtlas. Your profile and plans are kept in your browser, not in a server-side account.",
  },
  {
    icon: ShieldCheck,
    accent: "lime",
    title: "Requests go straight to GradBuddy",
    body: "Only the fields needed for a plan leave your browser, through AidAtlas's API route. There are no ad pixels or third-party trackers.",
  },
  {
    icon: Globe2,
    accent: "coral",
    title: "Share links carry your profile",
    body: "A share link encodes the scenario in the URL, including the numbers needed to reopen the comparison. Only share it with people you trust.",
  },
  {
    icon: Eye,
    accent: "sky",
    title: "Clear estimate labels",
    body: "AidAtlas marks GradBuddy estimates and shows how costs, grants, salary, and repayment assumptions were built.",
  },
  {
    icon: TriangleAlert,
    accent: "coral",
    title: "Estimates, not official offers",
    body: "Figures are planning estimates from GradBuddy. Confirm costs, grants, scholarships, and loan terms with each college's financial aid office.",
  },
];

const flowSteps = [
  {
    step: "1",
    title: "You enter your profile",
    body: "Your home state, household income, family contribution, and student contribution stay in your browser's local storage.",
  },
  {
    step: "2",
    title: "AidAtlas validates the request",
    body: "Only the fields needed for a plan are forwarded. Unknown fields are rejected, bodies are size limited, and requests are rate limited.",
  },
  {
    step: "3",
    title: "GradBuddy solves the plan",
    body: "GradBuddy estimates costs, aid, and salary and returns a loan plan, explanation, and signed link. It states that its service stores nothing.",
  },
  {
    step: "4",
    title: "The result returns to your browser",
    body: "AidAtlas compares the plans in memory and does not write your profile or plan to a database or log.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="subpage">
      <section className="subpage-hero">
        <div className="subpage-hero-inner">
          <span className="hero-eyebrow">
            <FileLock2 size={14} aria-hidden="true" />
            Privacy and trust
          </span>
          <h1 className="subpage-title">
            Your numbers are{" "}
            <span className="text-gradient">yours.</span>
          </h1>
          <p className="subpage-lede">
            AidAtlas is built to help you compare college costs without asking
            for an account or building a profile on a server. Here is exactly
            what happens to your information.
          </p>
        </div>
      </section>

      <section className="subpage-section">
        <div className="privacy-grid">
          {privacyCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.title} delay={index * 0.05}>
                <article className={`privacy-card privacy-${card.accent}`}>
                  <span className="privacy-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h2>{card.title}</h2>
                  <p>{card.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="subpage-section">
        <Reveal>
          <div className="privacy-flow-panel">
            <div className="privacy-flow-head">
              <span className="section-kicker">What happens when you build a plan</span>
              <h2 className="section-title">
                Four steps. No server-side profile.
              </h2>
            </div>
            <div className="privacy-flow-grid">
              {flowSteps.map((item) => (
                <div className="privacy-flow-step" key={item.step}>
                  <span>{item.step}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section className="subpage-section privacy-two-col">
        <Reveal>
          <article className="privacy-list-card">
            <h2>What AidAtlas never does</h2>
            <ul>
              <li>
                <CheckCircle2 size={17} aria-hidden="true" />
                Does not require an account or store a password.
              </li>
              <li>
                <CheckCircle2 size={17} aria-hidden="true" />
                Does not sell or share your profile with advertisers.
              </li>
              <li>
                <CheckCircle2 size={17} aria-hidden="true" />
                Does not log household income or plan responses on our server.
              </li>
              <li>
                <CheckCircle2 size={17} aria-hidden="true" />
                Does not claim an estimate is an official financial aid offer.
              </li>
            </ul>
          </article>
        </Reveal>
        <Reveal delay={0.08}>
          <article className="privacy-list-card">
            <h2>Share links, explained</h2>
            <p>
              When you copy a share link, AidAtlas encodes the comparison
              scenario in the URL. That includes your profile numbers and
              offers, so the person who opens the link can see and rerun the
              same comparison. Treat share links like any other document that
              contains your college cost details.
            </p>
            <p>
              The share link does not create a public page on AidAtlas unless
              you choose to share it. Clearing your browser storage or starting
              a new comparison removes the saved local scenario.
            </p>
            <Link href="/compare?start=1" className="btn btn-primary">
              Build a private comparison
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
        </Reveal>
      </section>

      <div className="subpage-footnote">
        <ShieldCheck size={15} aria-hidden="true" />
        Questions about privacy can be raised in the public GitHub repository.
      </div>
    </main>
  );
}
