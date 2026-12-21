import Link from "next/link";

export function AtlasMark({
  tone = "ink",
  withWordmark = true,
}: {
  tone?: "ink" | "cream";
  withWordmark?: boolean;
}) {
  const wordColor = tone === "cream" ? "#f8f4e9" : "#123c33";
  return (
    <span className="brand">
      <svg
        className="brand-mark"
        viewBox="0 0 64 64"
        role="img"
        aria-label="AidAtlas compass mark"
      >
        <rect width="64" height="64" rx="16" fill={tone === "cream" ? "#f2b35d" : "#123c33"} />
        <circle cx="32" cy="32" r="20" stroke={tone === "cream" ? "#123c33" : "#f6f1e6"} strokeWidth="2.5" strokeOpacity=".45" />
        <path d="M43.5 20.5L35.8 35.8L20.5 43.5L28.2 28.2L43.5 20.5Z" fill={tone === "cream" ? "#123c33" : "#f2b35d"} />
        <path d="M32 24.5L35.8 35.8L28.2 28.2L32 24.5Z" fill={tone === "cream" ? "#f8f4e9" : "#f6f1e6"} />
        <circle cx="32" cy="32" r="2.6" fill={tone === "cream" ? "#f2b35d" : "#123c33"} />
      </svg>
      {withWordmark ? (
        <span className="brand-word" style={{ color: wordColor }}>
          AidAtlas
        </span>
      ) : null}
    </span>
  );
}

export function BrandLink({ tone = "ink" }: { tone?: "ink" | "cream" }) {
  return (
    <Link href="/" className="brand-link" aria-label="AidAtlas home">
      <AtlasMark tone={tone} />
    </Link>
  );
}
