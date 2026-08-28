"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { SOLUTIONS } from "@/content/home";
import Reveal from "../motion/Reveal";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Solutions as a browsable index rather than a grid of tiles.
 *
 * The list on the left is the control surface and the panel on the right is
 * the payload: moving down the rows swaps a real description in, so the
 * section rewards scanning instead of asking you to click through to find out
 * what anything means. Hover, focus and tap all drive the same selection, so
 * a keyboard and a thumb get the behaviour a mouse gets.
 *
 * On a narrow screen the panel moves underneath the list rather than
 * disappearing — the preview is the content, so it can never be the thing
 * that gets dropped.
 */
export default function Solutions() {
  const [tab, setTab] = useState(0);
  const [active, setActive] = useState(0);

  const group = SOLUTIONS.tabs[tab];
  const entry = group.entries[active];

  const selectTab = (i: number) => {
    setTab(i);
    // the new group has its own entries; index 0 is the only safe carry-over
    setActive(0);
  };

  return (
    <section className="relative flex min-h-svh flex-col justify-center py-20 lg:py-24">
      <Shell>
        <Reveal>
          <Eyebrow>{SOLUTIONS.eyebrow}</Eyebrow>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="max-w-2xl font-display font-bold leading-[1.06] tracking-[-0.03em] text-(length:--text-head)">
              {SOLUTIONS.headline}
            </h2>

            {/* the two lenses onto the same fabric */}
            <div
              role="tablist"
              aria-label="Browse solutions by"
              className="flex shrink-0 gap-1 rounded-full border border-line p-1"
            >
              {SOLUTIONS.tabs.map((t, i) => (
                <button
                  key={t.key}
                  role="tab"
                  type="button"
                  aria-selected={tab === i}
                  onClick={() => selectTab(i)}
                  className={`relative rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    tab === i ? "text-canvas" : "text-mute hover:text-ink"
                  }`}
                >
                  {tab === i && (
                    // one shared layoutId slides the pill between the tabs
                    // instead of cross-fading two separate backgrounds
                    <motion.span
                      layoutId="solutions-tab"
                      transition={{ duration: 0.4, ease: EASE }}
                      className="absolute inset-0 rounded-full bg-ink"
                    />
                  )}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* ---- the index ---- */}
          <ul className="border-t border-line">
            {group.entries.map((e, i) => {
              const on = i === active;
              return (
                <li key={e.href} className="border-b border-line">
                  <Link
                    href={e.href}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group relative flex items-center gap-5 py-5 lg:py-6"
                  >
                    {/* The thread creeps in from the left on the active row.
                        It is positioned, so every sibling that has to sit on
                        top of it must be positioned too — a plain inline span
                        would be painted underneath. */}
                    <motion.span
                      aria-hidden
                      animate={{ scaleX: on ? 1 : 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="absolute inset-y-0 left-0 w-full origin-left"
                      style={{
                        background:
                          "linear-gradient(90deg, var(--human-soft), transparent 70%)",
                      }}
                    />
                    <span className="relative font-mono text-[11px] text-faint">0{i + 1}</span>
                    <span
                      className={`relative flex-1 font-display text-lg leading-snug tracking-[-0.02em] transition-colors duration-300 lg:text-xl ${
                        on ? "text-ink" : "text-mute"
                      }`}
                    >
                      {e.label}
                    </span>
                    <motion.span
                      aria-hidden
                      animate={{ x: on ? 0 : -6, opacity: on ? 1 : 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="relative shrink-0 text-ink"
                    >
                      →
                    </motion.span>
                  </Link>
                </li>
              );
            })}

            <li className="pt-5">
              <ArrowLink href={group.all.href}>{group.all.label}</ArrowLink>
            </li>
          </ul>

          {/* ---- the preview ---- */}
          <div className="relative min-h-[15rem] overflow-hidden rounded-2xl border border-line bg-canvas-2 p-7 lg:min-h-[19rem] lg:p-9">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full opacity-[0.14] blur-3xl"
              style={{ background: "var(--human)" }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={`${group.key}-${entry.href}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="relative flex h-full flex-col"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  {entry.meta}
                </span>
                <h3 className="mt-4 font-display text-[clamp(1.375rem,2.4vw,1.875rem)] font-bold leading-tight tracking-[-0.03em]">
                  {entry.label}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-mute lg:text-base">
                  {entry.lede}
                </p>
                <div className="mt-auto pt-7">
                  <ArrowLink href={entry.href}>Explore this solution</ArrowLink>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Shell>
    </section>
  );
}
