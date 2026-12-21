import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Calculator,
  CheckCircle2,
  CircleDollarSign,
  FileCheck2,
  Layers,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "See how AidAtlas turns college aid offers into GradBuddy loan plans, compares them side by side, and keeps every estimate transparent.",
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    title: "How AidAtlas works | College offers to real loan plans",
    description:
      "Learn how AidAtlas uses the GradBuddy Plan API to compare borrowing, monthly payments, and payoff dates across college offers.",
    url: `${SITE_URL}/how-it-works`,
  },
};

const steps = [
  {
    number: "01",
    icon: Layers,
    accent: "sky",
    title: "Add your profile once",
    body: "Enter your home state, household income, family contribution, and student contribution. Every offer uses the same assumptions, so the comparison stays fair.",
  },
  {
    number: "02",
    icon: Calculator,
    accent: "lime",
    title: "Bring up to four offers",
    body: "Search 5,900+ colleges, choose a degree and major, set your housing plan, and add outside scholarships or aid adjustments if you have them.",
  },
  {
    number: "03",
    icon: Sparkles,
    accent: "coral",
    title: "Compare the real math",
    body: "GradBuddy estimates costs, aid, and salary and solves a loan plan for each offer. AidAtlas turns those results into one clear side-by-side view.",
  },
];

const metrics = [
  {
    icon: Wallet,
    label: "Total borrowed",
    body: "The total loan amount across college for that offer, based on costs, aid, and contributions.",
  },
  {
    icon: CircleDollarSign,
    label: "Lowest fixed monthly payment",
    body: "The smallest fixed monthly payment that pays the loans off. It is often lower than the recommended payoff payment.",
  },
  {
    icon: FileCheck2,
    label: "Total repaid",
    body: "What the loans cost over their life, including interest. Compare it with the minimum-only cost to see the savings.",
  },
  {
    icon: BookOpen,
    label: "Aid and scholarships per year",
    body: "Estimated grants and scholarships for year one, based on household income and any outside awards you add.",
  },
  {
    icon: Calculator,
    label: "Debt-free year",
    body: "An estimate of when the loans are fully repaid under GradBuddy's recommended plan for that offer.",
  },
  {
    icon: ShieldCheck,
    label: "No workable plan",
    body: "When the required payments exceed the suggested budget, AidAtlas says so clearly and shows ways to close the gap.",
  },
];

const faqs = [
  {
    question: "Is AidAtlas free to use?",
    answer:
      "Yes. AidAtlas requires no account, no payment, and no subscription. You can compare offers, adjust scholarships, share a link, and print the results at no cost.",
  },
  {
    question: "Where do the estimates come from?",
    answer:
      "Costs, aid, salary, and loan plans come from the GradBuddy Plan API. AidAtlas adds comparison logic, badges, charts, and plain-language insights on top of GradBuddy's results.",
  },
  {
    question: "Are these official financial aid offers?",
    answer:
      "No. AidAtlas and GradBuddy provide estimates to help you compare scenarios. Always confirm costs, grants, scholarships, and loan terms with each college's financial aid office.",
  },
  {
    question: "What happens when I add an outside scholarship?",
    answer:
      "GradBuddy treats a scholarships list as the student's total aid, replacing its own grant estimate. AidAtlas first keeps GradBuddy's estimated aid row, then calls the API again with that estimate plus your outside award. That preserves the estimated grant and gives you an accurate new plan.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No. Your comparison stays in your browser. Share links encode the profile and offers so another person can reopen the same comparison.",
  },
  {
    question: "Which offers can I compare?",
    answer:
      "You can compare up to four college and major combinations at once, across associate, bachelor's, and master's programs where available. All offers use the same student profile.",
  },
];

export default function HowItWorksPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <main className="subpage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <section className="subpage-hero">
        <div className="subpage-hero-inner">
          <span className="hero-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            How AidAtlas works
          </span>
          <h1 className="subpage-title">
            From confusing letters to a plan you can{" "}
            <span className="text-gradient">defend.</span>
          </h1>
          <p className="subpage-lede">
            AidAtlas does not guess at your future. It sends one student
            profile to the GradBuddy Plan API for each offer, then turns the
            returned plans into a comparison you can actually discuss with a
            parent, counselor, or financial aid office.
          </p>
        </div>
      </section>

      <section className="subpage-section">
        <div className="steps-grid">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.number} delay={index * 0.08}>
                <article className={`step-card step-${step.accent}`}>
                  <div className="step-card-top">
                    <span className="step-big-number">{step.number}</span>
                    <span className="step-card-icon">
                      <Icon size={21} aria-hidden="true" />
                    </span>
                  </div>
                  <h2>{step.title}</h2>
                  <p>{step.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="subpage-section">
        <Reveal>
          <div className="api-panel">
            <div className="api-panel-copy">
              <span className="section-kicker">Powered by GradBuddy</span>
              <h2 className="section-title">
                One request per offer. A real loan plan back.
              </h2>
              <p>
                AidAtlas uses the GradBuddy Plan API for college and major
                lookups, cost and aid estimates, salary assumptions, loan
                optimization, and signed share links. The heavy financial
                modeling stays with GradBuddy; AidAtlas focuses on comparison,
                clarity, and scenario editing.
              </p>
              <div className="api-endpoints">
                <span>POST /v1/plan</span>
                <span>GET /v1/colleges</span>
                <span>GET /v1/colleges/:id/majors</span>
                <span>GET /health</span>
              </div>
              <a
                href="https://uat.gradbuddy.io/developers"
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                Read the API docs
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="api-callout">
              <span className="api-callout-icon">
                <BadgeCheck size={20} aria-hidden="true" />
              </span>
              <h3>Why the two-call scholarship flow matters</h3>
              <p>
                If you add a $5,000 outside scholarship, sending only that award
                would replace GradBuddy&apos;s estimated grant. AidAtlas first
                reads the estimated aid row, then calls GradBuddy again with
                both the estimate and your award.
              </p>
              <div className="api-flow">
                <span>Estimate aid</span>
                <i aria-hidden="true">→</i>
                <span>Keep grant row</span>
                <i aria-hidden="true">→</i>
                <span>Add your award</span>
                <i aria-hidden="true">→</i>
                <span>Recalculate</span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="subpage-section">
        <Reveal>
          <div className="section-head-center">
            <span className="section-kicker">What the numbers mean</span>
            <h2 className="section-title">
              Every label on the results page, explained.
            </h2>
            <p className="section-sub">
              No hidden formulas and no jargon. Here is what each number
              represents before you open a signed GradBuddy plan.
            </p>
          </div>
        </Reveal>
        <div className="metrics-explain-grid">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Reveal key={metric.label} delay={index * 0.04}>
                <article className="metric-explain-card">
                  <span className="metric-explain-icon">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <h3>{metric.label}</h3>
                  <p>{metric.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="subpage-section faq-section">
        <Reveal>
          <div className="section-head-center">
            <span className="section-kicker">Questions, answered</span>
            <h2 className="section-title">Good to know before you compare.</h2>
          </div>
        </Reveal>
        <div className="faq-list">
          {faqs.map((faq) => (
            <details className="faq-item" key={faq.question}>
              <summary>
                <span>{faq.question}</span>
                <span className="faq-plus" aria-hidden="true" />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="subpage-section">
        <Reveal>
          <div className="cta-panel">
            <div>
              <span className="section-kicker">See it with real numbers</span>
              <h2 className="section-title">
                Compare a few offers and see the difference.
              </h2>
              <p>
                Load the sample comparison or start with your own profile. No
                account and no cost.
              </p>
            </div>
            <div className="cta-panel-actions">
              <Link href="/compare?start=1" className="btn btn-primary btn-large">
                Start comparing
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/compare?sample=1" className="btn btn-glass btn-large">
                Try the sample
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <div className="subpage-footnote">
        <CheckCircle2 size={15} aria-hidden="true" />
        Estimates are for planning only. Confirm final aid and loan terms with
        each college.
      </div>
    </main>
  );
}
