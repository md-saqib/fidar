import Link from "next/link";
import {
  CONTACT_EMAIL,
  DEMO_HREF,
  FOOTER_BLURB,
  FOOTER_COLUMNS,
  OFFICES,
  SOCIALS,
} from "@/content/site";
import Logo from "./Logo";
import Marquee from "./motion/Marquee";

/**
 * The footer restates the brand at full size: an oversized wordmark that
 * bleeds to the page edges, with the four offices running past it on a
 * scroll-reactive marquee. The link columns sit above it so the wordmark is
 * the last thing on the page rather than a caption under the links.
 *
 * It sits on the dark stage rather than on paper. Every colour in here was
 * already a token, so it was never *inconsistent* — it was just resolving
 * against the light set, which left the site's last screen as a sheet of white
 * under a homepage that is dark from the hero all the way through the planes.
 * `on-stage` re-points the same tokens at the stage set, so the wordmark, the
 * rules, the marquee and every link below resolve dark without a single
 * `text-white/60` being written at a call site — which is the whole reason that
 * class exists. See the palette in globals.css.
 *
 * `data-dark-stage` for the same reason the hero and the planes carry it: the
 * footer is tall enough to be under the bar when the page is scrolled to the
 * bottom, and the nav has to know to paint light ink over it.
 */
export default function Footer() {
  return (
    <footer
      className="on-stage relative overflow-hidden border-t border-line"
      data-dark-stage
    >
      <div className="mx-auto w-full max-w-[88rem] px-6 pt-20 lg:px-10 lg:pt-28">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.1fr]">
          <div>
            <Logo id="footer" className="mb-5" />
            <p className="max-w-[17rem] text-sm leading-relaxed text-mute">{FOOTER_BLURB}</p>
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
              <span key={o.city} className="flex items-center gap-[3vw]">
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
          <span className="font-mono text-[11px] text-faint">
            © {new Date().getFullYear()} Fidar Limited. All rights reserved.
          </span>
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

      {/* Oversized wordmark. It is decorative — the accessible brand name is
          already in the Logo above — so it is hidden from the tree rather than
          read out a second time as a stray word. */}
      <div aria-hidden className="select-none px-6 pb-6 lg:px-10">
        <div
          className="font-display font-bold leading-[0.78] tracking-[-0.05em] text-transparent"
          style={{
            fontSize: "clamp(4rem, 21vw, 20rem)",
            // Mixed from --ink rather than a fixed colour: a hardcoded
            // near-white fades out to nothing against a light canvas. Mixing
            // the theme's own foreground keeps the same faint presence in both
            // — dark grey on paper, pale grey on black.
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
