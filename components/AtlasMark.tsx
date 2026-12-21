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
      <img
        className="brand-logo"
        src="/logo.png"
        alt=""
        width={44}
        height={44}
        aria-hidden="true"
      />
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
