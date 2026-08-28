"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CONTACT_EMAIL, DEMO_HREF, NAV_LINKS, OFFICES, SOCIALS } from "@/content/site";
import { setScrollLocked } from "@/lib/lenis";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/** height of the bar itself */
const BAR = 72;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A single bar with a hamburger at every breakpoint, opening a full-screen
 * overlay — the pattern the reference site uses.
 *
 * The trade is deliberate: a desktop link row plus hover dropdowns competes
 * with the page for attention on a site whose whole point is the scroll. One
 * control that opens one surface keeps the bar quiet, and gives every route
 * (including the sub-routes that were buried in dropdowns) the same weight.
 */
export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  // The export is built with `trailingSlash`, so usePathname() hands back
  // "/platform/" while the hrefs here are written without it. Compare on a
  // normalised form or no link is ever marked as the current page.
  const current = pathname.replace(/\/+$/, "") || "/";
  const isActive = (href: string) => current === href.split("#")[0].replace(/\/+$/, "");

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    // hide on the way down, bring it back the moment you scroll up
    setHidden(y > 400 && y > prev && !open);
  });

  // The overlay covers the viewport, so the page behind it must not scroll.
  useEffect(() => {
    setScrollLocked(open, "nav");
    return () => setScrollLocked(false, "nav");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // the route can change without this component unmounting
  useEffect(() => setOpen(false), [pathname]);

  // flattened so the overlay lists every destination, including the ones that
  // used to be reachable only from a hover dropdown
  const groups = NAV_LINKS.map((l) => ({
    label: l.label,
    href: l.href,
    children: "children" in l ? l.children : undefined,
  }));

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.4, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-[60] transition-colors duration-300 ${
          scrolled && !open
            ? "border-b border-line bg-canvas/85 backdrop-blur-xl"
            : "border-b border-transparent"
        }`}
      >
        <nav
          style={{ height: BAR }}
          className="mx-auto flex max-w-[88rem] items-center justify-between px-6 lg:px-10"
        >
          <Link href="/" aria-label="Fidar home" className="relative z-10 shrink-0">
            <Logo id="nav" />
          </Link>

          <div className="relative z-10 flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              href={DEMO_HREF}
              className="hidden rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-opacity hover:opacity-85 sm:block"
            >
              Book a Demo
            </Link>

            {/* The label doubles as the state readout, so the control says what
                it will do rather than relying on the icon alone. */}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="flex items-center gap-3 rounded-full border border-line px-4 py-2 transition-colors hover:border-line-2"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                {open ? "Close" : "Menu"}
              </span>
              <span aria-hidden className="flex h-3 w-4 flex-col justify-center gap-[4px]">
                <motion.span
                  animate={{ rotate: open ? 45 : 0, y: open ? 2.5 : 0 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="block h-px w-4 bg-ink"
                />
                <motion.span
                  animate={{ rotate: open ? -45 : 0, y: open ? -2.5 : 0 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="block h-px w-4 bg-ink"
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* ---- full-screen menu ---- */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-[59] flex flex-col overflow-y-auto overscroll-contain bg-canvas pt-[72px]"
          >
            <div className="mx-auto flex w-full max-w-[88rem] flex-1 flex-col px-6 lg:px-10">
              <ul className="flex-1 py-6 lg:py-10">
                {groups.map((group, i) => (
                  <motion.li
                    key={group.label}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 + i * 0.06, duration: 0.6, ease: EASE }}
                    className="border-b border-line py-5 lg:py-6"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-baseline lg:justify-between lg:gap-10">
                      <Link
                        href={group.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(group.href) ? "page" : undefined}
                        className="group flex items-baseline gap-4"
                      >
                        <span className="font-mono text-[11px] text-faint">
                          0{i + 1}
                        </span>
                        <span
                          className={`font-display text-[clamp(1.75rem,4.5vw,3rem)] font-bold leading-none tracking-[-0.035em] transition-colors ${
                            isActive(group.href) ? "text-ink" : "text-mute group-hover:text-ink"
                          }`}
                        >
                          {group.label}
                        </span>
                      </Link>

                      {/* the old dropdown contents, promoted to peers rather
                          than hidden behind another interaction */}
                      {group.children && (
                        <div className="flex flex-wrap gap-x-6 gap-y-2 pl-8 lg:justify-end lg:pl-0">
                          {group.children.map((c) => (
                            <Link
                              key={c.label}
                              href={c.href}
                              onClick={() => setOpen(false)}
                              className="text-sm text-faint transition-colors hover:text-ink"
                            >
                              {c.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="flex flex-col gap-6 border-t border-line py-8 sm:flex-row sm:items-end sm:justify-between"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
                    Get in touch
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="mt-2 block font-display text-lg tracking-[-0.02em] transition-colors hover:text-human"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                    {OFFICES.map((o) => o.city).join(" · ")}
                  </p>
                </div>

                <div className="flex items-center gap-5">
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
                  <Link
                    href={DEMO_HREF}
                    onClick={() => setOpen(false)}
                    className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-canvas sm:hidden"
                  >
                    Book a Demo
                  </Link>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
