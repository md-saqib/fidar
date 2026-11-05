import Link from "next/link";
import {
  CONTACT_EMAIL,
  DEMO_HREF,
  FOOTER_BLURB,
  FOOTER_COLUMNS,
  OFFICES,
  SOCIALS,
} from "@/lib/site";
import FooterMark from "./FooterMark";
import Marquee from "./motion/Marquee";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-canvas-2">
      <div className="mx-auto w-full max-w-[88rem] px-6 pt-20 lg:px-10 lg:pt-28">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.1fr]">
          <div>
            <FooterMark />
            <p className="mt-7 max-w-[19rem] text-sm leading-relaxed text-mute">
              {FOOTER_BLURB}
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
                {col.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-mute transition-colors hover:text-ink"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
              Contact
            </h2>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-sm text-mute transition-colors hover:text-ink"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <Link
                  href={DEMO_HREF}
                  className="text-sm text-mute transition-colors hover:text-ink"
                >
                  Book a Demo
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* the four offices, carried past on the page's own scroll velocity */}
        <div className="mt-20 border-y border-line py-5">
          <Marquee baseVelocity={2} className="font-mono text-[11px] uppercase tracking-[0.28em] text-faint">
            {OFFICES.map((o) => (
              <span key={o.city} className="flex items-center gap-[3vw] max-lg:gap-6 max-lg:whitespace-nowrap">
                {o.city}
                <span
                  aria-hidden
                  className="h-1 w-1 rounded-full"
                  style={{ background: "linear-gradient(90deg, var(--human), var(--agent))" }}
                />
              </span>
            ))}
          </Marquee>
        </div>

        <div className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="font-mono text-[11px] text-faint">
              © {new Date().getFullYear()} Fidar Limited. All rights reserved.
            </span>
            <button
              type="button"
              data-cookie-settings
              className="font-mono text-[11px] text-faint transition-colors hover:text-ink"
            >
              Cookie settings
            </button>
          </div>
          <div className="flex gap-7">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer noopener"
                className="text-sm text-mute transition-colors hover:text-ink"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div aria-hidden className="select-none px-6 pb-6 lg:px-10">
        <div
          className="font-display font-bold leading-[0.78] tracking-[-0.05em] text-transparent"
          style={{
            fontSize: "clamp(4rem, 21vw, 20rem)",
            backgroundImage:
              "linear-gradient(180deg, color-mix(in srgb, var(--ink) 20%, transparent) 0%, color-mix(in srgb, var(--ink) 5%, transparent) 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
          }}
        >
          FIDAR
        </div>
      </div>
    </footer>
  );
}
