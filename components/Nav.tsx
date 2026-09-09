"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CONTACT_EMAIL, DEMO_HREF, NAV_LINKS, OFFICES, SOCIALS } from "@/lib/site";
import { setScrollLocked } from "@/lib/lenis";
import { useTheme } from "@/lib/useTheme";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/** height of the bar itself */
const BAR = 72;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * One line per destination, shown in the menu's detail panel. They live here
 * rather than in the route table because they are menu copy — written to be
 * read at a glance while choosing, not to describe the page once you are on it.
 */
const GROUP_NOTES: Record<string, string> = {
  Platform: "One cryptographic core. Four security planes, each solving a different trust problem.",
  Solutions: "The same fabric, cut three ways — by industry, by use case, by the role that owns it.",
  "Why Fidar": "What changes when identity, access and agency finally share one proof layer.",
  "Trust Center": "The architecture, the certifications, and how the cryptography is governed.",
  Company: "Who is building this, where they are, and who they are hiring.",
};

/**
 * Stage token values, applied to the header alone while it sits over a section
 * marked `data-dark-stage` — something near-black on a page that, in light
 * mode, is not. In dark mode that is the hero and the plane instrument; in
 * light it is only the hero's video frame, because the footage is graded for
 * near-black whatever the theme says and the rooms around it are not.
 *
 * Every control in the bar is already painted from these variables, so
 * overriding them here re-themes the whole header without touching a class.
 * Without it the bar is near-black ink on a near-black hero.
 *
 * They point at the `--stage-*` tokens rather than repeating their values, so
 * the stage is defined in exactly one place (app/globals.css).
 */
const OVER_DARK = {
  "--canvas": "var(--stage)",
  "--canvas-2": "var(--stage-2)",
  "--panel": "rgba(246, 244, 251, 0.05)",
  "--panel-2": "rgba(246, 244, 251, 0.09)",
  "--line": "var(--stage-line)",
  "--line-2": "var(--stage-line-2)",
  "--ink": "var(--stage-ink)",
  "--mute": "var(--stage-mute)",
  "--faint": "var(--stage-faint)",
} as React.CSSProperties;

/**
 * One bar, one menu.
 *
 * The bar carries the mark, the demo action and the menu control — nothing
 * else. Everything the site can reach lives inside the overlay, including the
 * Platform dropdown: the four product pages open *within* the menu rather than
 * from a second control in the bar, so there is one surface to open and one
 * place to look.
 *
 * The overlay is exactly one screen and never scrolls. That constraint is what
 * shapes it: routes on the left, the selected route's contents on the right,
 * contact along the bottom. A menu you have to scroll is a page, and a page is
 * not what you wanted when you clicked Menu.
 */
export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [active, setActive] = useState<string>(NAV_LINKS[0].label);
  const { scrollY } = useScroll();
  // Which sections are dark is now a function of the theme — the hero and the
  // plane instrument carry `data-dark-stage` in dark and drop it in light, and
  // the hero moves it onto its video frame — so the answer below has to be
  // recomputed when the switch is pressed, not only when the page moves.
  const theme = useTheme();

  // The export is built with `trailingSlash`, so usePathname() hands back
  // "/platform/" while the hrefs here are written without it. Compare on a
  // normalised form or no link is ever marked as the current page.
  const current = pathname.replace(/\/+$/, "") || "/";
  const isActive = (href: string) => current === href.split("#")[0].replace(/\/+$/, "");

  // Measured against the *middle* of the bar rather than its top edge, so the
  // swap happens as the stage passes behind the controls instead of the
  // instant its first pixel clears them.
  const syncDarkStage = () => {
    // querySelectorAll, not querySelector: the homepage has more than one dark
    // stage now (the hero and the planes), and matching only the first left the
    // bar painting dark ink on dark once you reached the second.
    const stages = document.querySelectorAll("[data-dark-stage]");
    const mid = BAR / 2;
    let over = false;
    for (const stage of stages) {
      const r = stage.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        over = true;
        break;
      }
    }
    setOverDark(over);
  };

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    syncDarkStage();
    // Hide-on-scroll-down is suppressed over the stage: the hero is a pin, so
    // scrolling there runs the scroll position up while the page appears to
    // stand still — and a bar that vanishes while nothing moves reads as a
    // glitch rather than as a bar getting out of the way.
    setHidden(!overDark && !open && y > 400 && y > prev);
  });

  // The scroll event alone never fires for the first paint, a resize, or a
  // route change onto a page that has a stage — all of which change the answer.
  useEffect(() => {
    syncDarkStage();
    window.addEventListener("resize", syncDarkStage);
    return () => window.removeEventListener("resize", syncDarkStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, theme]);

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
  useEffect(() => {
    setOpen(false);
    setActive(NAV_LINKS[0].label);
  }, [pathname]);

  const groups = NAV_LINKS.map((l) => ({
    label: l.label,
    href: l.href,
    children: "children" in l ? l.children : undefined,
  }));

  const activeGroup = groups.find((g) => g.label === active) ?? groups[0];

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.4, ease: EASE }}
        // the overlay is a full canvas surface of its own, so the bar goes back
        // to the page's real palette the moment it opens
        style={overDark && !open ? OVER_DARK : undefined}
        // `text-ink` has to be re-declared *here*, on the element that carries
        // the OVER_DARK overrides. `color` inherits as a resolved value, not as
        // the variable that produced it: <body class="text-ink"> computed
        // `var(--ink)` against the page palette long before this header
        // redefined `--ink`, so everything drawing its colour by inheritance —
        // the wordmark, the menu label — kept arriving as near-black ink on the
        // near-black hero. Recomputing it on this element picks up the local
        // value. Anything using `bg-ink` was never affected, which is why the
        // hamburger bars showed while the text beside them did not.
        className={`fixed inset-x-0 top-0 z-[60] text-ink transition-colors duration-300 ${
          !open && !overDark && scrolled
            ? "border-b border-line bg-canvas/85 backdrop-blur-xl"
            : "border-b border-transparent"
        }`}
      >
        {/* ---- the stage scrim ----
            Over the hero the bar has no background of its own, because a solid
            strip across the top of a full-bleed video is exactly what the shot
            is trying to avoid. What it needs instead is contrast: a short
            gradient that fades to nothing, so the mark and the controls stay
            legible over whatever frame happens to be playing behind them. */}
        <AnimatePresence>
          {overDark && !open && (
            <motion.div
              key="scrim"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[140%]"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(10,6,18,0.78) 0%, rgba(10,6,18,0.42) 55%, rgba(10,6,18,0) 100%)",
              }}
            />
          )}
        </AnimatePresence>

        <nav
          style={{ height: BAR }}
          className="mx-auto flex max-w-[88rem] items-center justify-between px-6 lg:px-10"
        >
          <Link href="/" aria-label="Fidar home" className="relative z-10 shrink-0">
            <Logo id="nav" />
          </Link>

          <div className="relative z-10 flex items-center gap-2 sm:gap-3">
            {/* Painted from the same tokens as everything else in the bar, so
                the OVER_DARK overrides above re-theme it over a dark stage
                without it knowing a stage exists. */}
            <ThemeToggle />

            <Link
              href={DEMO_HREF}
              className="btn-brand hidden rounded-full px-5 py-2.5 text-sm font-medium sm:block"
            >
              Book a Demo
            </Link>

            {/* ---- the menu control ----
                The label doubles as the state readout, so the button says what
                it will do rather than leaving the icon to imply it.

                Two details that were wrong before. The label used to swap the
                word in place, and "Menu" and "Close" are not the same width, so
                the button — and the icon inside it — jumped sideways on every
                open. Now an invisible "Close" holds the box open and the two
                words cross-fade on top of it in the same grid cell.

                The bars used to be flex children with a gap, which meant the X
                was assembled out of a gap, two heights and two nudges that only
                agreed by arithmetic. They now share one grid cell, centred:
                spread apart they are a hamburger, rotated in place they are an
                X, and the centre is the centre by construction. */}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              className={`flex items-center gap-3 rounded-full border px-4 py-2 transition-colors ${
                open
                  ? "border-line-2"
                  : "border-line bg-canvas/40 backdrop-blur-sm hover:border-line-2"
              }`}
            >
              <span className="grid font-mono text-[11px] uppercase tracking-[0.18em]">
                <span aria-hidden className="invisible col-start-1 row-start-1">
                  Close
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={open ? "close" : "menu"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="col-start-1 row-start-1 text-left"
                  >
                    {open ? "Close" : "Menu"}
                  </motion.span>
                </AnimatePresence>
              </span>

              <span aria-hidden className="grid h-4 w-4 place-items-center">
                <motion.span
                  animate={{ rotate: open ? 45 : 0, y: open ? 0 : -3 }}
                  transition={{ duration: 0.32, ease: EASE }}
                  className="col-start-1 row-start-1 block h-[1.5px] w-4 rounded-full bg-ink"
                />
                <motion.span
                  animate={{ rotate: open ? -45 : 0, y: open ? 0 : 3 }}
                  transition={{ duration: 0.32, ease: EASE }}
                  className="col-start-1 row-start-1 block h-[1.5px] w-4 rounded-full bg-ink"
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* ---- the menu: one screen, never scrolls ---- */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-[59] h-[100svh] overflow-hidden bg-canvas"
          >
            {/* the ramp, thrown across the far corner and blurred out — the
                only colour in an otherwise white room */}
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-40 -right-32 h-[34rem] w-[34rem] opacity-[0.16] blur-[90px]"
              style={{ background: "var(--brand-gradient)", borderRadius: "45%" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.5]"
              style={{
                backgroundImage:
                  "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
                backgroundSize: "88px 88px",
                maskImage: "radial-gradient(70% 60% at 78% 30%, black, transparent 75%)",
                WebkitMaskImage:
                  "radial-gradient(70% 60% at 78% 30%, black, transparent 75%)",
              }}
            />

            <div className="relative mx-auto flex h-full max-w-[88rem] flex-col px-6 pt-[72px] lg:px-10">
              {/* `min-h-0` is load-bearing: without it a flex child refuses to
                  shrink below its content and the panel pushes the contact
                  strip off the bottom of the screen. */}
              <div className="grid min-h-0 flex-1 items-center gap-6 py-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-8">
                {/* ---------- routes ---------- */}
                <ul className="flex flex-col">
                  {groups.map((group, i) => {
                    const selected = group.label === active;
                    return (
                      <motion.li
                        key={group.label}
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.16 + i * 0.055, duration: 0.55, ease: EASE }}
                        // `pointerenter` fires on touch too, so on a phone
                        // merely tapping a row — on the way to its link — threw
                        // open a different group's children underneath your
                        // finger. Hover is a mouse gesture; touch has the
                        // chevron.
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setActive(group.label);
                        }}
                        className="border-b border-line last:border-b-0"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <Link
                            href={group.href}
                            onClick={() => setOpen(false)}
                            onFocus={() => setActive(group.label)}
                            aria-current={isActive(group.href) ? "page" : undefined}
                            className="group flex flex-1 items-baseline gap-3.5 py-3.5 lg:gap-4 lg:py-4"
                          >
                            <span className="font-mono text-[11px] text-faint">0{i + 1}</span>
                            <span className="relative">
                              <span
                                className={`block font-display text-[clamp(1.75rem,7vw,2.6rem)] font-bold leading-none tracking-[-0.035em] transition-colors duration-300 ${
                                  selected || isActive(group.href) ? "text-ink" : "text-mute"
                                }`}
                              >
                                {group.label}
                              </span>
                              {/* the ramp, drawn under whichever route is
                                  being considered */}
                              <span
                                aria-hidden
                                className={`absolute -bottom-1.5 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                  selected ? "scale-x-100" : "scale-x-0"
                                }`}
                                style={{ background: "var(--brand-gradient)" }}
                              />
                            </span>
                          </Link>

                          {/* On a phone there is no room for a detail panel, so
                              this is the disclosure that swaps the pill row
                              below. On desktop the same job is done by hover,
                              and the control would be noise. */}
                          {group.children && (
                            <button
                              type="button"
                              onClick={() => setActive(selected ? "" : group.label)}
                              aria-expanded={selected}
                              aria-label={`${selected ? "Hide" : "Show"} ${group.label} links`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-mute transition-colors hover:border-line-2 hover:text-ink lg:hidden"
                            >
                              <motion.span
                                aria-hidden
                                animate={{ rotate: selected ? 180 : 0 }}
                                transition={{ duration: 0.35, ease: EASE }}
                              >
                                <svg width="11" height="7" viewBox="0 0 11 7" fill="none">
                                  <path
                                    d="M1 1L5.5 5.5L10 1"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </motion.span>
                            </button>
                          )}
                        </div>

                        {/* ---- phone: the children ----
                            Labels only, in two columns. Pills read as tags —
                            metadata about the row above them — and these are
                            destinations, so they are set as a list with the
                            ramp as each row's marker, matching how the detail
                            panel presents the same links on desktop.

                            Two columns because the notes are what would push
                            this menu past one screen, and a single column of
                            five rows nearly does it on its own. */}
                        <AnimatePresence initial={false}>
                          {group.children && selected && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.4, ease: EASE }}
                              className="grid grid-cols-2 gap-x-4 overflow-hidden pb-3 pl-[1.9rem] lg:hidden"
                            >
                              {group.children.map((child) => (
                                <li key={child.label}>
                                  <Link
                                    href={child.href}
                                    onClick={() => setOpen(false)}
                                    aria-current={isActive(child.href) ? "page" : undefined}
                                    className="group/child flex items-center gap-2.5 py-2"
                                  >
                                    <span
                                      aria-hidden
                                      className={`h-[3px] w-4 shrink-0 origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                        isActive(child.href) ? "scale-x-100" : "scale-x-[0.45]"
                                      }`}
                                      style={{ background: "var(--brand-gradient)" }}
                                    />
                                    <span
                                      className={`text-sm font-medium tracking-[-0.01em] ${
                                        isActive(child.href) ? "text-ink" : "text-mute"
                                      }`}
                                    >
                                      {child.label}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    );
                  })}
                </ul>

                {/* ---------- detail panel ----------
                    Desktop only. It is what buys the single screen: the
                    children live beside the routes instead of under them, so
                    the list never grows as you open things. */}
                <div className="hidden min-h-0 lg:block">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeGroup.label}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="rounded-3xl border border-line bg-canvas-2/70 p-8 backdrop-blur-sm"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                        {activeGroup.label}
                      </p>
                      <p className="mt-3 max-w-md text-base leading-relaxed text-mute">
                        {GROUP_NOTES[activeGroup.label]}
                      </p>

                      {activeGroup.children ? (
                        <ul className="mt-7 grid gap-1 sm:grid-cols-2">
                          {activeGroup.children.map((child, j) => (
                            <motion.li
                              key={child.label}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                delay: 0.05 + j * 0.04,
                                duration: 0.35,
                                ease: EASE,
                              }}
                            >
                              <Link
                                href={child.href}
                                onClick={() => setOpen(false)}
                                aria-current={isActive(child.href) ? "page" : undefined}
                                className="group/child block rounded-xl px-3.5 py-3 transition-colors hover:bg-panel"
                              >
                                <span
                                  aria-hidden
                                  className={`mb-2 block h-[3px] w-9 origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                    isActive(child.href)
                                      ? "scale-x-100"
                                      : "scale-x-[0.35] group-hover/child:scale-x-100"
                                  }`}
                                  style={{ background: "var(--brand-gradient)" }}
                                />
                                <span className="block font-display text-base font-bold tracking-[-0.03em] text-ink">
                                  {child.label}
                                </span>
                                {"note" in child && child.note && (
                                  <span className="mt-0.5 block text-[13px] leading-snug text-mute">
                                    {child.note}
                                  </span>
                                )}
                              </Link>
                            </motion.li>
                          ))}
                        </ul>
                      ) : (
                        <Link
                          href={activeGroup.href}
                          onClick={() => setOpen(false)}
                          className="group/open mt-7 inline-flex items-center gap-2 text-sm font-medium text-ink"
                        >
                          Open {activeGroup.label}
                          <span
                            aria-hidden
                            className="transition-transform duration-300 group-hover/open:translate-x-1"
                          >
                            →
                          </span>
                        </Link>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* ---------- contact strip ---------- */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.6 }}
                className="flex shrink-0 flex-col gap-3 border-t border-line py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-display text-base tracking-[-0.02em] transition-colors hover:text-brand"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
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
                    className="btn-brand rounded-full px-4 py-2 text-sm font-medium sm:hidden"
                  >
                    Demo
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
