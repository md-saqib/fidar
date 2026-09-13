import Link from "next/link";
import Magnetic from "./motion/Magnetic";

/** The page gutter. Every section's content sits inside one of these. */
export function Shell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[88rem] px-6 lg:px-10 ${className}`}>{children}</div>
  );
}

/** Mono label with the two-thread dot, used above every section head. */
export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-mute ${className}`}
    >
      <span
        aria-hidden
        className="h-[6px] w-[6px] shrink-0 rounded-full"
        style={{ background: "linear-gradient(90deg, var(--human), var(--agent))" }}
      />
      {children}
    </span>
  );
}

/** Gradient kicker that takes the eyebrow's place when a section's label must stand out. */
export function Highlight({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`font-display text-xl font-bold tracking-[-0.03em] lg:text-2xl ${className}`}>
      <span className="brand-text">{children}</span>
    </p>
  );
}

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  target?: React.HTMLAttributeAnchorTarget;
  className?: string;
};

export function Button({
  href,
  children,
  variant = "primary",
  target,
  className = "",
}: ButtonProps) {
  const base =
    "group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 text-sm font-medium transition-colors duration-300";

  const styles =
    variant === "primary"
      ? "btn-brand"
      : "border border-line-2 text-ink hover:border-ink/50";

  const inner = (
    <>
      <span className="relative z-10">{children}</span>
      <span
        aria-hidden
        className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
      >
        →
      </span>
      {variant === "ghost" && (
        <span
          aria-hidden
          className="absolute inset-0 origin-bottom scale-y-0 opacity-20 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
          style={{ background: "var(--brand-gradient)" }}
        />
      )}
    </>
  );

  const external = href.startsWith("http") || href.startsWith("mailto:");
  const newTab = target ? target === "_blank" : href.startsWith("http");

  return (
    <Magnetic strength={0.25}>
      {external ? (
        <a
          href={href}
          target={newTab ? "_blank" : target}
          rel={newTab ? "noreferrer noopener" : undefined}
          className={`${base} ${styles} ${className}`}
        >
          {inner}
        </a>
      ) : (
        <Link
          href={href}
          target={target}
          rel={newTab ? "noreferrer noopener" : undefined}
          className={`${base} ${styles} ${className}`}
        >
          {inner}
        </Link>
      )}
    </Magnetic>
  );
}

/** A quieter inline link with an arrow that slides on hover. */
export function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const cls = `group inline-flex items-center gap-2 text-sm text-mute transition-colors hover:text-ink ${className}`;
  const inner = (
    <>
      <span className="relative">
        {children}
        <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-ink transition-all duration-300 group-hover:w-full" />
      </span>
      <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer noopener" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
