/**
 * The Fidar mark: two threads crossing inside a woven envelope, with the
 * cryptographic core at the centre. Ported from the client's inline SVG and
 * given a unique gradient id per instance — two copies on one page (nav and
 * footer) would otherwise share, and collide on, a single `id`.
 */
export default function Logo({
  className = "",
  id = "brand",
  withWordmark = true,
}: {
  className?: string;
  id?: string;
  withWordmark?: boolean;
}) {
  const gid = `logo-grad-${id}`;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 shrink-0" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="24" y2="24">
            <stop offset="0" stopColor="var(--human)" />
            <stop offset="1" stopColor="var(--agent)" />
          </linearGradient>
        </defs>
        <path
          d="M4 6 Q12 2 20 6 Q22 12 20 18 Q12 22 4 18 Q2 12 4 6Z"
          stroke={`url(#${gid})`}
          strokeWidth="1.6"
        />
        <circle cx="12" cy="12" r="2.4" fill={`url(#${gid})`} />
      </svg>
      {withWordmark && (
        <span className="font-display text-[15px] font-bold tracking-[0.18em]">FIDAR</span>
      )}
    </span>
  );
}
