import Link from "next/link";
import Magnetic from "./motion/Magnetic";

/**
 * Shared layout and control primitives. Kept in one file because each is a
 * handful of lines and they are almost always imported together.
 */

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

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

/**
 * The site's call to action.
 *
 * Primary *is* the brand ramp — see `.btn-brand` in globals.css, where the
 * gradient is laid down double-width so hovering slides it across.
 *
 * External links and mailto: fall through to a plain anchor; next/link would
 * try to client-navigate them.
 */
export function Button({
  href,
  children,
  variant = "primary",
  className = "",
}: ButtonProps) {
  const base =
    "group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 text-sm font-medium transition-colors duration-300";

  // A ghost button used to need an `onStage` flag to force white ink on the
  // dark hero, because the hero was dark whatever the theme was. Every surface
  // follows the theme now, so `--ink` and `--line-2` are already right
  // wherever the button lands — including inside `.stage-surface`, which
  // redefines both — and the flag was the last place a second palette could
  // have been written by hand.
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
      {/* the ramp sweeps up from the bottom edge on hover, at low alpha so it
          reads as a wash behind the label rather than a second fill */}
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

  return (
    <Magnetic strength={0.25}>
      {external ? (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer noopener" : undefined}
         
          className={`${base} ${styles} ${className}`}
        >
          {inner}
        </a>
      ) : (
        <Link href={href} className={`${base} ${styles} ${className}`}>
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
