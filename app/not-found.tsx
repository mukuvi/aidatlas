import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-icon">
          <Compass size={26} aria-hidden="true" />
        </span>
        <span className="section-kicker">404 · Off the map</span>
        <h1>This page is not on the atlas.</h1>
        <p>
          The link may have moved or never existed. Head back home or start a
          fresh college offer comparison.
        </p>
        <div className="not-found-actions">
          <Link href="/" className="btn btn-primary">
            <ArrowLeft size={16} aria-hidden="true" />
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
