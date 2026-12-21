import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Compass,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandLink } from "./AtlasMark";
import { Footer } from "./Footer";

const previewOffers = [
  {
    name: "Carleton College",
    amount: 19265,
    width: 60,
    accent: "sage",
    tag: "Lowest borrowing",
  },
  {
    name: "University of Minnesota",
    amount: 28752,
    width: 89,
    accent: "clay",
  },
  {
    name: "Macalester College",
    amount: 32303,
    width: 100,
    accent: "gold",
  },
];

const steps = [
  {
    number: "01",
    title: "Add your profile once",
    body: "Home state, household income, and what your family and you can contribute each year. One profile applies to every offer.",
  },
  {
    number: "02",
    title: "Bring up to four offers",
    body: "Pick a college, choose a degree and major, set housing, and add outside scholarships. GradBuddy estimates the rest.",
  },
  {
    number: "03",
    title: "Compare the real math",
    body: "See borrowing, monthly payments, aid, and payoff dates side by side, then open the signed GradBuddy plan for each one.",
  },
];

export function Landing({
  onStart,
  onSample,
}: {
  onStart: () => void;
  onSample: () => void;
}) {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <BrandLink />
        <nav className="landing-nav-links" aria-label="Primary">
          <a href="#why">Why AidAtlas</a>
          <a href="#how">How it works</a>
          <a
            href="https://github.com/mukuvi/cosmo-hacks-2026"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </nav>
        <button className="btn btn-small btn-ink" onClick={onStart} type="button">
          Start a comparison
        </button>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow-pill">
              <Sparkles size={14} aria-hidden="true" />
              Built for Cosmo Hacks 2026
            </p>
            <h1>
              The college offer is real.
              <br />
              <span className="hero-accent">The plan should be too.</span>
            </h1>
            <p className="hero-lede">
              AidAtlas turns confusing college aid letters into a clear
              side-by-side comparison. See what you will actually borrow, pay
              each month, and owe after graduation before you commit.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-large" onClick={onStart} type="button">
                Build my comparison
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button className="btn btn-secondary btn-large" onClick={onSample} type="button">
                <Play size={16} aria-hidden="true" />
                See a live sample
              </button>
            </div>
            <ul className="hero-trust" aria-label="Product promises">
              <li>
                <ShieldCheck size={16} aria-hidden="true" />
                No account needed
              </li>
              <li>
                <ShieldCheck size={16} aria-hidden="true" />
                Not saved on our server
              </li>
              <li>
                <ShieldCheck size={16} aria-hidden="true" />
                Powered by GradBuddy
              </li>
            </ul>
          </div>

          <div className="hero-visual" aria-label="Example AidAtlas comparison preview">
            <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
            <article className="preview-card">
              <div className="preview-top">
                <div>
                  <p className="preview-kicker">Live sample idea</p>
                  <h2>3 offers, one clear picture</h2>
                </div>
                <span className="preview-chip">Total borrowed</span>
              </div>
              <div className="preview-bars">
                {previewOffers.map((offer) => (
                  <div className="preview-row" key={offer.name}>
                    <div className="preview-row-head">
                      <span>{offer.name}</span>
                      <strong>${offer.amount.toLocaleString("en-US")}</strong>
                    </div>
                    <div className="preview-track">
                      <div
                        className={`preview-fill preview-fill-${offer.accent}`}
                        style={{ width: `${offer.width}%` }}
                      />
                    </div>
                    {offer.tag ? (
                      <span className="preview-tag">{offer.tag}</span>
                    ) : null}
                  </div>
                ))}
              </div>
              <div className="preview-footer">
                <div className="preview-stat">
                  <span>Household income</span>
                  <strong>$52,000</strong>
                </div>
                <div className="preview-stat">
                  <span>Major</span>
                  <strong>Economics</strong>
                </div>
                <div className="preview-stat">
                  <span>Home state</span>
                  <strong>Minnesota</strong>
                </div>
              </div>
              <p className="preview-note">
                Illustrative sample using real GradBuddy estimates. Your numbers
                may differ.
              </p>
            </article>
            <div className="floating-insight floating-insight-top">
              <span className="floating-icon">
                <Calculator size={16} aria-hidden="true" />
              </span>
              <div>
                <strong>Carleton: $19,265 borrowed</strong>
                <span>Private aid can beat the sticker price</span>
              </div>
            </div>
            <div className="floating-insight floating-insight-bottom">
              <span className="floating-icon floating-icon-gold">
                <Compass size={16} aria-hidden="true" />
              </span>
              <div>
                <strong>Paying minimums costs more</strong>
                <span>See the savings on every plan</span>
              </div>
            </div>
          </div>
        </section>

        <section className="problem-section" id="why">
          <div className="section-intro">
            <p className="section-label">Why AidAtlas</p>
            <h2>
              A $20,000 grant can make a private college cheaper than the state
              school. That math is rarely on the page.
            </h2>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon">
                <Layers size={21} aria-hidden="true" />
              </span>
              <h3>One place for every offer</h3>
              <p>
                Put up to four college and major combinations next to each
                other. Same profile, same assumptions, no spreadsheet guesswork.
              </p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-icon-clay">
                <Calculator size={21} aria-hidden="true" />
              </span>
              <h3>Real plans, not rough guesses</h3>
              <p>
                Every card comes from GradBuddy&apos;s optimizer, with estimated
                costs, aid, salary, borrowing, repayment, and a signed plan
                link.
              </p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-icon-gold">
                <Compass size={21} aria-hidden="true" />
              </span>
              <h3>Built to help you act</h3>
              <p>
                See which offer borrows least, which has the lowest fixed
                monthly payment, and where paying only the minimum quietly
                costs more.
              </p>
            </article>
          </div>
        </section>

        <section className="how-section" id="how">
          <div className="how-copy">
            <p className="section-label">How it works</p>
            <h2>From confusing letters to a plan you can discuss.</h2>
            <p className="how-lede">
              AidAtlas does not replace your financial aid office or GradBuddy.
              It gives you a shared view, so a counselor, parent, or student can
              ask better questions in one sitting.
            </p>
            <div className="api-card">
              <div className="api-card-head">
                <span className="api-dot" aria-hidden="true" />
                GradBuddy Plan API
              </div>
              <p>
                Sends one request for a student, gets back a complete borrowing
                and repayment plan, a plain-language explanation, and a signed
                link that reopens the exact plan on GradBuddy.
              </p>
              <a
                href="https://uat.gradbuddy.io/developers"
                target="_blank"
                rel="noreferrer"
              >
                Read the API docs <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
          <ol className="steps-list">
            {steps.map((step) => (
              <li className="step-item" key={step.number}>
                <span className="step-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="cta-band">
          <div>
            <p className="section-label section-label-cream">Ready when you are</p>
            <h2>Compare the offers. See the real monthly number.</h2>
            <p>
              Start with your own numbers or load a Minnesota sample to watch
              the full comparison in action.
            </p>
          </div>
          <div className="cta-band-actions">
            <button className="btn btn-gold btn-large" onClick={onSample} type="button">
              <Play size={16} aria-hidden="true" />
              Load the sample
            </button>
            <button className="btn btn-outline-light btn-large" onClick={onStart} type="button">
              Start from scratch
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
