"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal } from "./Reveal";
import { HeroHeadline } from "./HeroHeadline";

const features = [
  {
    accent: "blue",
    title: "One place for every offer",
    body: "Put up to four college and major combinations next to each other. Same profile, same assumptions, no spreadsheet guesswork.",
  },
  {
    accent: "sky",
    title: "Real plans, not rough guesses",
    body: "Every card comes from GradBuddy's optimizer, with estimated costs, aid, salary, borrowing, repayment, and a signed plan link.",
  },
  {
    accent: "orange",
    title: "Built to help you act",
    body: "See which offer borrows least, which has the lowest fixed monthly payment, and where paying only the minimum quietly costs more.",
  },
];

export function HomePage() {
  const reduce = useReducedMotion();

  return (
    <main className="home-page">
      <section className="home-hero">
        {reduce ? (
          <img
            className="home-hero-bg"
            src="/backgrounds/campus-globe-poster.jpg"
            alt=""
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            aria-hidden="true"
          />
        ) : (
          <video
            className="home-hero-bg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/backgrounds/campus-globe-poster.jpg"
            aria-hidden="true"
            tabIndex={-1}
          >
            <source src="/backgrounds/campus-globe.mp4" type="video/mp4" />
          </video>
        )}
        <div className="home-hero-scrim" aria-hidden="true" />
        <div className="home-hero-inner home-hero-inner-single">
          <motion.div
            className="home-hero-copy"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroHeadline />
            <p className="home-lede">
              AidAtlas turns confusing college aid letters into a clear
              side-by-side comparison. See what you&apos;ll actually borrow, pay
              each month, and owe after graduation before you commit.
            </p>
            <div className="hero-actions">
              <Link href="/compare?start=1" className="btn btn-primary btn-large">
                Start comparing
              </Link>
              <Link href="/compare?sample=1" className="btn btn-secondary btn-large">
                See a live sample
              </Link>
            </div>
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
          ].map((stat, index) => (
            <motion.div
              className="stat-item"
              key={stat.label}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.55,
                delay: index * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </motion.div>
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
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.06}>
              <article className={`feature-card feature-${feature.accent}`}>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            </Reveal>
          ))}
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
                </Link>
                <Link href="/how-it-works" className="btn btn-secondary">
                  See how it works
                </Link>
              </div>
            </div>
            <div className="workflow-points">
              <div className="workflow-point">
                <div>
                  <strong>Add your profile once</strong>
                  <p>Home state, income, and yearly contributions shape every offer.</p>
                </div>
              </div>
              <div className="workflow-point">
                <div>
                  <strong>Bring up to four offers</strong>
                  <p>Choose a college, degree, major, housing plan, and outside awards.</p>
                </div>
              </div>
              <div className="workflow-point">
                <div>
                  <strong>Compare and act</strong>
                  <p>Open the signed GradBuddy plan, share a link, or download the report.</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
