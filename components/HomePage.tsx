"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Calculator,
  Compass,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Reveal } from "./Reveal";
import { AnimatedNumber } from "./AnimatedNumber";

const previewOffers = [
  {
    name: "Carleton College",
    subtitle: "Economics · Private",
    amount: 19265,
    width: 60,
    color: "lime",
    badge: "Lowest borrowing",
  },
  {
    name: "University of Minnesota",
    subtitle: "Economics · Public",
    amount: 28752,
    width: 89,
    color: "sky",
  },
  {
    name: "Macalester College",
    subtitle: "Economics · Private",
    amount: 32303,
    width: 100,
    color: "coral",
  },
];

const features = [
  {
    icon: Layers,
    accent: "sky",
    title: "One place for every offer",
    body: "Put up to four college and major combinations next to each other. Same profile, same assumptions, no spreadsheet guesswork.",
    tag: "Side-by-side clarity",
  },
  {
    icon: Calculator,
    accent: "lime",
    title: "Real plans, not rough guesses",
    body: "Every card comes from GradBuddy's optimizer, with estimated costs, aid, salary, borrowing, repayment, and a signed plan link.",
    tag: "Powered by GradBuddy",
  },
  {
    icon: Compass,
    accent: "coral",
    title: "Built to help you act",
    body: "See which offer borrows least, which has the lowest fixed monthly payment, and where paying only the minimum quietly costs more.",
    tag: "Clear next steps",
  },
];

export function HomePage() {
  const reduce = useReducedMotion();

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-aurora hero-aurora-one" aria-hidden="true" />
        <div className="hero-aurora hero-aurora-two" aria-hidden="true" />
        <div className="home-hero-inner">
          <motion.div
            className="home-hero-copy"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="hero-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              College planning, made clear
            </span>
            <h1 className="home-title">
              The college offer is real.
              <span className="home-title-accent">The plan should be too.</span>
            </h1>
            <p className="home-lede">
              AidAtlas turns confusing college aid letters into a clear
              side-by-side comparison. See what you&apos;ll actually borrow, pay
              each month, and owe after graduation before you commit.
            </p>
            <div className="hero-actions">
              <Link href="/compare?start=1" className="btn btn-primary btn-large">
                Start comparing
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/compare?sample=1" className="btn btn-secondary btn-large">
                <Play size={16} aria-hidden="true" />
                See a live sample
              </Link>
            </div>
            <ul className="hero-trust" aria-label="Product highlights">
              <li>
                <ShieldCheck size={15} aria-hidden="true" />
                No account needed
              </li>
              <li>
                <ShieldCheck size={15} aria-hidden="true" />
                Nothing saved on our servers
              </li>
              <li>
                <BadgeCheck size={15} aria-hidden="true" />
                Real GradBuddy plans
              </li>
            </ul>
          </motion.div>

          <motion.div
            className="home-hero-visual"
            initial={reduce ? false : { opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.8,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-two" aria-hidden="true" />

            <div className="preview-panel">
              <div className="preview-panel-head">
                <div>
                  <span className="preview-kicker">Sample comparison</span>
                  <h2>3 offers, one clear picture</h2>
                </div>
                <span className="preview-pill">Total borrowed</span>
              </div>

              <div className="preview-list">
                {previewOffers.map((offer, index) => (
                  <motion.div
                    className="preview-offer"
                    key={offer.name}
                    initial={reduce ? false : { opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.28 + index * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <div className="preview-offer-head">
                      <div>
                        <strong>{offer.name}</strong>
                        <span>{offer.subtitle}</span>
                      </div>
                      <div className="preview-offer-value">
                        <AnimatedNumber
                          value={offer.amount}
                          prefix="$"
                          duration={1.1}
                        />
                      </div>
                    </div>
                    <div className="preview-track">
                      <motion.div
                        className={`preview-fill preview-fill-${offer.color}`}
                        initial={reduce ? false : { width: 0 }}
                        animate={{ width: `${offer.width}%` }}
                        transition={{
                          duration: 1,
                          delay: 0.45 + index * 0.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </div>
                    {offer.badge ? (
                      <span className="preview-badge">
                        <TrendingDown size={12} aria-hidden="true" />
                        {offer.badge}
                      </span>
                    ) : null}
                  </motion.div>
                ))}
              </div>

              <div className="preview-meta">
                <div>
                  <span>Household income</span>
                  <strong>$52,000</strong>
                </div>
                <div>
                  <span>Major</span>
                  <strong>Economics</strong>
                </div>
                <div>
                  <span>Home state</span>
                  <strong>Minnesota</strong>
                </div>
              </div>
              <p className="preview-note">
                Illustrative sample using real GradBuddy estimates. Your numbers
                may differ.
              </p>
            </div>

            <motion.div
              className="floating-note floating-note-top"
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="floating-note-icon">
                <BadgeCheck size={17} aria-hidden="true" />
              </span>
              <div>
                <strong>Carleton: $19,265 borrowed</strong>
                <span>Private aid can beat the sticker price</span>
              </div>
            </motion.div>

            <motion.div
              className="floating-note floating-note-bottom"
              animate={reduce ? undefined : { y: [0, 8, 0] }}
              transition={{
                duration: 6.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.7,
              }}
            >
              <span className="floating-note-icon floating-note-icon-coral">
                <Calculator size={17} aria-hidden="true" />
              </span>
              <div>
                <strong>Paying minimums costs more</strong>
                <span>See the savings on every plan</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="home-stats" aria-label="AidAtlas at a glance">
        <div className="home-stats-inner">
          {[
            { value: "5,900+", label: "US colleges searchable" },
            { value: "4", label: "Offers compared side by side" },
            { value: "0", label: "Accounts required" },
            { value: "1", label: "Profile across every offer" },
          ].map((stat) => (
            <div className="stat-item" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section why-section" id="why">
        <Reveal>
          <div className="section-head-center">
            <span className="section-kicker">Why AidAtlas</span>
            <h2 className="section-title">
              A $20,000 grant can make a private college cheaper than the state
              school. That math is rarely on the page.
            </h2>
            <p className="section-sub">
              AidAtlas puts the real borrowing, monthly payment, and payoff date
              next to every offer, so the decision is based on the full picture.
            </p>
          </div>
        </Reveal>

        <div className="feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 0.08}>
                <article className={`feature-card feature-${feature.accent}`}>
                  <div className="feature-icon">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <span className="feature-tag">{feature.tag}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="home-section workflow-band">
        <Reveal>
          <div className="workflow-panel">
            <div className="workflow-copy">
              <span className="section-kicker">Built for real decisions</span>
              <h2 className="section-title">
                From confusing letters to a plan you can discuss.
              </h2>
              <p>
                Build one profile, bring up to four offers, and compare real
                plans in minutes. Share the result with a parent, counselor, or
                financial aid office, then explore a what-if scholarship scenario
                without losing the original estimate.
              </p>
              <div className="workflow-actions">
                <Link href="/compare?sample=1" className="btn btn-primary">
                  Try the live sample
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/how-it-works" className="btn btn-secondary">
                  See how it works
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="workflow-points">
              <div className="workflow-point">
                <span>01</span>
                <div>
                  <strong>Add your profile once</strong>
                  <p>Home state, income, and yearly contributions shape every offer.</p>
                </div>
              </div>
              <div className="workflow-point">
                <span>02</span>
                <div>
                  <strong>Bring up to four offers</strong>
                  <p>Choose a college, degree, major, housing plan, and outside awards.</p>
                </div>
              </div>
              <div className="workflow-point">
                <span>03</span>
                <div>
                  <strong>Compare and act</strong>
                  <p>Open the signed GradBuddy plan, share a link, or print the report.</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="home-section home-cta-section">
        <Reveal>
          <div className="cta-panel">
            <div>
              <span className="section-kicker">Ready when you are</span>
              <h2 className="section-title">
                Compare the offers. See the real monthly number.
              </h2>
              <p>
                Start with your own numbers or load a sample comparison to see
                the full experience in action.
              </p>
            </div>
            <div className="cta-panel-actions">
              <Link href="/compare?start=1" className="btn btn-primary btn-large">
                Start comparing
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/compare?sample=1" className="btn btn-glass btn-large">
                Load the sample
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
