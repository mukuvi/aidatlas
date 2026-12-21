import Link from "next/link";

export function AtlasMark({
  withWordmark = true,
  compact = false,
}: {
  withWordmark?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={`brand ${compact ? "brand-compact" : ""}`}>
      <svg
        className="brand-mark"
        viewBox="0 0 64 64"
        role="img"
        aria-label="AidAtlas logo"
      >
        <defs>
          <linearGradient id="atlas-mark-gradient" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ddff83" />
            <stop offset="0.55" stopColor="#b9ef5f" />
            <stop offset="1" stopColor="#6fd3ff" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="19" fill="url(#atlas-mark-gradient)" />
        <circle
          cx="32"
          cy="32"
          r="20.5"
          fill="none"
          stroke="#071426"
          strokeOpacity="0.26"
          strokeWidth="2.2"
        />
        <path d="M45.5 18.5L36.6 36.6L18.5 45.5L27.4 27.4L45.5 18.5Z" fill="#071426" />
        <path d="M32 24.2L36.6 36.6L27.4 27.4L32 24.2Z" fill="#f8fbff" fillOpacity="0.92" />
        <circle cx="32" cy="32" r="3" fill="#ddff83" />
        <circle cx="49.2" cy="16.6" r="2.1" fill="#071426" fillOpacity="0.5" />
      </svg>
      {withWordmark ? <span className="brand-word">AidAtlas</span> : null}
    </span>
  );
}

export function BrandLink({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand-link" aria-label="AidAtlas home">
      <AtlasMark compact={compact} />
    </Link>
  );
}
