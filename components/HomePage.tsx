"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Reveal } from "./Reveal";
import { AnimatedNumber } from "./AnimatedNumber";
import { TypedHeadline } from "./TypedHeadline";

const previewOffers = [
  {
    name: "Carleton College",
    subtitle: "Economics, Private",
    amount: 19265,
    width: 60,
    color: "blue",
    badge: "Lowest borrowing",
  },
  {
    name: "University of Minnesota",
    subtitle: "Economics, Public",
    amount: 28752,
    width: 89,
    color: "sky",
  },
  {
    name: "Macalester College",
    subtitle: "Economics, Private",
    amount: 32303,
    width: 100,
    color: "navy",
  },
];

const features = [
  {
    title: "One place for every offer",
    body: "Put up to four college and major combinations next to each other. Same profile, same assumptions, no spreadsheet guesswork.",
  },
  {
    title: "Real plans, not rough guesses",
    body: "Every card comes from GradBuddy's optimizer, with estimated costs, aid, salary, borrowing, repayment, and a signed plan link.",
  },
  {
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
          <div className="home-hero-video-bg home-hero-poster" aria-hidden="true" />
        ) : (
          <video
            className="home-hero-video-bg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/hero-bg-poster.jpg"
            aria-hidden="true"
            tabIndex={-1}
          >
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>
        )}
        <div className="home-hero-scrim" aria-hidden="true" />
        <div className="home-hero-inner">
          <motion.div
            className="home-hero-copy"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <TypedHeadline />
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

          <motion.div
            className="home-hero-visual"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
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
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.18 + index * 0.06,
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
                          duration={0.9}
                        />
                      </div>
                    </div>
                    <div className="preview-track">
                      <motion.div
                        className={`preview-fill preview-fill-${offer.color}`}
                        initial={reduce ? false : { width: 0 }}
                        animate={{ width: `${offer.width}%` }}
                        transition={{
                          duration: 0.8,
                          delay: 0.28 + index * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </div>
                    {offer.badge ? (
                      <span className="preview-badge">{offer.badge}</span>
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
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.06}>
              <article className="feature-card">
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
