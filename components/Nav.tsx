"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AUDIENCES, CONTACT_EMAIL, DEMO_HREF, NAV_LINKS, OFFICES, SOCIALS } from "@/lib/site";
import { setScrollLocked } from "@/lib/lenis";
import { useTheme } from "@/lib/useTheme";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/** height of the bar itself */
const BAR = 72;

const EASE = [0.16, 1, 0.3, 1] as const;

const GROUP_NOTES: Record<string, string> = {
  Platform: "One cryptographic core. Four security planes, each solving a different trust problem.",
  Solutions: "Banking authentication, workforce identity, legacy access or AI agents — start where the risk is, on one architecture.",
  "Why Fidar": "What changes when identity, access and agency finally share one proof layer.",
  "Trust Center": "The architecture, the certifications, and how the cryptography is governed.",
  Company: "Who is building this, what they believe, and where they work.",
};

type Child = {
  label: string;
  href: string;
  note?: string;
  /** set on the four planes only — see PRODUCTS in lib/site.ts */
  audience?: string;
};

function splitByAudience(children: readonly Child[]) {
  const lead = children.filter((c) => !c.audience);
  const bands = AUDIENCES.map((audience) => ({
    audience,
    items: children.filter((c) => c.audience === audience),
  })).filter((b) => b.items.length > 0);
  return { lead, bands };
}

/** the ramp marker that precedes every child link, lit when it is the page */
function Tick({ on, wide = false }: { on: boolean; wide?: boolean }) {
  return (
    <span
      aria-hidden
      className={`${wide ? "mb-2 block h-[3px] w-9" : "h-[3px] w-4 shrink-0"} origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        on ? "scale-x-100" : wide ? "scale-x-[0.35] group-hover/child:scale-x-100" : "scale-x-[0.45]"
      }`}
      style={{ background: "var(--brand-gradient)" }}
    />
  );
}

function PanelChildren({
  items,
  isActive,
  onNavigate,
}: {
  items: readonly Child[];
  isActive: (href: string) => boolean;
  onNavigate: () => void;
}) {
  const { lead, bands } = splitByAudience(items);

  const Row = ({ child, wide }: { child: Child; wide: boolean }) => (
    <Link
      href={child.href}
      onClick={onNavigate}
      aria-current={isActive(child.href) ? "page" : undefined}
      className="group/child block rounded-xl px-3.5 py-3 transition-colors hover:bg-panel"
    >
      <Tick on={isActive(child.href)} wide={wide} />
      <span className="block font-display text-base font-bold tracking-[-0.03em] text-ink">
        {child.label}
      </span>
      {child.note && (
        <span className="mt-0.5 block text-[13px] leading-snug text-mute">
          {child.note}
        </span>
      )}
    </Link>
  );

  if (bands.length === 0) {
    return (
      <ul className="mt-7 grid gap-1 sm:grid-cols-2">
        {items.map((child, j) => (
          <motion.li
            key={child.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + j * 0.04, duration: 0.35, ease: EASE }}
          >
            <Row child={child} wide />
          </motion.li>
        ))}
      </ul>
    );
  }

  return (
    <div className="mt-6">
      {lead.map((child, j) => (
        <motion.div
          key={child.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 + j * 0.04, duration: 0.35, ease: EASE }}
          className="mb-4 border-b border-line pb-3"
        >
          <Link
            href={child.href}
            onClick={onNavigate}
            aria-current={isActive(child.href) ? "page" : undefined}
            className="group/child flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-panel"
          >
            <Tick on={isActive(child.href)} />
            <span className="font-display text-base font-bold tracking-[-0.03em] text-ink">
              {child.label}
            </span>
            {child.note && (
              <span className="hidden text-[13px] text-mute sm:block">
                {child.note}
              </span>
            )}
          </Link>
        </motion.div>
      ))}

      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-3">
        {bands.map((band, bi) => (
          <motion.div
            key={band.audience}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + bi * 0.07, duration: 0.4, ease: EASE }}
          >
            <p className="px-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
              {band.audience}
            </p>
            <ul className="mt-2">
              {band.items.map((child) => (
                <li key={child.label}>
                  <Row child={child} wide />
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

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

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [active, setActive] = useState<string>(NAV_LINKS[0].label);
  const { scrollY } = useScroll();
  const theme = useTheme();

  const current = pathname.replace(/\/+$/, "") || "/";
  const isActive = (href: string) => current === href.split("#")[0].replace(/\/+$/, "");

  const syncDarkStage = () => {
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
    setHidden(!overDark && !open && y > 400 && y > prev);
  });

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
        style={overDark && !open ? OVER_DARK : undefined}
        className={`fixed inset-x-0 top-0 z-[60] text-ink transition-colors duration-300 ${
          !open && !overDark && scrolled
            ? "border-b border-line bg-canvas/85 backdrop-blur-xl"
            : "border-b border-transparent"
        }`}
      >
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
            <Logo
              className="h-6 w-auto sm:h-7"
              priority
              tone={overDark ? "dark" : "auto"}
            />
          </Link>

          <div className="relative z-10 flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              href={DEMO_HREF}
              className="btn-brand hidden rounded-xl px-5 py-2.5 text-sm font-medium sm:block"
            >
              Book a Demo
            </Link>

            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              className={`flex items-center gap-3 rounded-xl border px-4 py-2 transition-colors ${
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

      {/* ---- the menu: one screen on desktop, scrolls below the bar on mobile ---- */}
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

            <div data-lenis-prevent className="relative mx-auto flex h-full max-w-[88rem] flex-col px-6 pt-[72px] lg:px-10 max-lg:mt-[72px] max-lg:h-[calc(100%-72px)] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:pt-0">
              <div className="grid min-h-0 flex-1 items-center gap-6 py-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-8 max-lg:flex-auto max-lg:shrink-0">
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
                              <span
                                aria-hidden
                                className={`absolute -bottom-1.5 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                  selected ? "scale-x-100" : "scale-x-0"
                                }`}
                                style={{ background: "var(--brand-gradient)" }}
                              />
                            </span>
                          </Link>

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

                        <AnimatePresence initial={false}>
                          {group.children && selected && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.4, ease: EASE }}
                              className="overflow-hidden pb-3 pl-[1.9rem] lg:hidden"
                            >
                              {(() => {
                                const { lead, bands } = splitByAudience(
                                  group.children as readonly Child[],
                                );
                                const Row = ({ child }: { child: Child }) => (
                                  <Link
                                    href={child.href}
                                    onClick={() => setOpen(false)}
                                    aria-current={isActive(child.href) ? "page" : undefined}
                                    className="group/child flex items-center gap-2.5 py-1.5"
                                  >
                                    <Tick on={isActive(child.href)} />
                                    <span
                                      className={`text-sm font-medium tracking-[-0.01em] ${
                                        isActive(child.href) ? "text-ink" : "text-mute"
                                      }`}
                                    >
                                      {child.label}
                                    </span>
                                  </Link>
                                );

                                if (bands.length === 0) {
                                  return (
                                    <ul className="grid grid-cols-2 gap-x-4">
                                      {group.children!.map((child) => (
                                        <li key={child.label}>
                                          <Row child={child as Child} />
                                        </li>
                                      ))}
                                    </ul>
                                  );
                                }

                                return (
                                  <>
                                    <ul className="grid grid-cols-2 gap-x-4">
                                      {lead.map((child) => (
                                        <li key={child.label}>
                                          <Row child={child} />
                                        </li>
                                      ))}
                                    </ul>
                                    {bands.map((band) => (
                                      <div
                                        key={band.audience}
                                        className="mt-2.5 grid grid-cols-[7.5rem_1fr] items-baseline gap-x-3"
                                      >
                                        <p className="font-mono text-[9px] uppercase leading-6 tracking-[0.18em] text-faint">
                                          {band.audience}
                                        </p>
                                        <ul>
                                          {band.items.map((child) => (
                                            <li key={child.label}>
                                              <Row child={child} />
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    ))}
                                  </>
                                );
                              })()}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    );
                  })}
                </ul>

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
                        <PanelChildren
                          items={activeGroup.children}
                          isActive={isActive}
                          onNavigate={() => setOpen(false)}
                        />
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
                    className="btn-brand rounded-xl px-4 py-2 text-sm font-medium sm:hidden"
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
