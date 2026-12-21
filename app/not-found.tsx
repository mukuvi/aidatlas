import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="section-kicker">404</span>
        <h1>This page is not on the atlas.</h1>
        <p>
          The link may have moved or never existed. Head back home or start a
          fresh college offer comparison.
        </p>
        <div className="not-found-actions">
          <Link href="/" className="btn btn-primary">
            Back home
          </Link>
          <Link href="/compare" className="btn btn-secondary">
            Open the comparison
          </Link>
        </div>
      </div>
    </main>
  );
}
