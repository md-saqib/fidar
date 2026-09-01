"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { CHAPTERS } from "@/content/platform";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import DepthCard from "../motion/DepthCard";
import Reveal, { RevealGroup, RevealItem } from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const THREAD: Record<string, string> = {
  human: "var(--human)",
  agent: "var(--agent)",
};

/**
 * One product chapter — Identi5, Agenti5 or Authi5.
 *
 * Each chapter is a deep-link target (`#identi5`) because the nav still offers
 * the three products as separate destinations; folding them into one page kept
 * the client's structure without three thin routes.
 *
 * The chapter announces itself with its own name set oversized behind the
 * modules and drifting against them — three chapters on one route need a hard
 * visual break between them, and a heading alone was not providing one.
 *
 * `scroll-mt` accounts for the fixed bar, so landing on a hash does not park
 * the chapter heading underneath it.
 */
function Chapter({ chapter, index }: { chapter: (typeof CHAPTERS)[number]; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();
  const accent = THREAD[chapter.thread] ?? THREAD.human;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start center"],
  });
  // the chapter's own thread draws itself down the left rule as it enters
  const railScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // the ghost wordmark runs the full length of the chapter, so it needs its
  // own progress rather than the entrance range the rail uses
  const { scrollYProgress: full } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const ghostX = useTransform(full, [0, 1], ["8%", "-8%"]);
  const ghostY = useTransform(full, [0, 1], [40, -40]);

  const wash = `radial-gradient(40rem 26rem at ${
    index % 2 === 0 ? "88%" : "12%"
  } 0%, color-mix(in srgb, ${accent} 9%, transparent), transparent 65%)`;

  return (
    <section
      ref={ref}
      id={chapter.id}
      // `overflow-clip`, never `overflow-hidden`: the ghost wordmark below is
      // wider than the section and has to be clipped, but `hidden` would make
      // this section a scrollport and the sticky chapter column would stop
      // sticking. `clip` clips without creating one.
      className="relative scroll-mt-24 overflow-clip border-b border-line py-20 lg:py-28"
    >
      {/* the chapter's name, oversized and inert behind everything */}
      <motion.span
        aria-hidden
        style={reduced ? undefined : { x: ghostX, y: ghostY }}
        className="pointer-events-none absolute -bottom-6 left-0 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.06em] text-ink/[0.035] lg:text-[16vw]"
      >
        {chapter.name}
      </motion.span>

      {/* a wash in the chapter's own thread colour, so the three chapters are
          distinguishable at a glance while scrolling past */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: wash }}
      />

      <Shell className="relative">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* ---- the chapter's identity ---- */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-start gap-5">
              {/* the product's own thread, drawing down the rule as the
                  chapter comes into view */}
              <div aria-hidden className="relative mt-2 hidden h-24 w-px bg-line lg:block">
                <motion.span
                  style={{
                    scaleY: pinned ? railScale : 1,
                    background: `linear-gradient(180deg, ${accent}, transparent)`,
                  }}
                  className="absolute inset-0 block origin-top"
                />
              </div>

              <div>
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: accent }}
                >
                  {chapter.tag}
                </span>
                <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-bold leading-none tracking-[-0.04em]">
                  <SplitText text={chapter.name} />
                </h2>
                <p className="mt-4 max-w-md text-sm text-mute lg:text-base">{chapter.tagline}</p>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-mute">{chapter.lede}</p>
                <div className="mt-7">
                  <ArrowLink href="/book-a-demo">Book a demo of {chapter.name}</ArrowLink>
                </div>
              </div>
            </div>
          </div>

          {/* ---- what it does ---- */}
          <div>
            <RevealGroup className="grid gap-3 sm:grid-cols-2">
              {chapter.modules.map((m) => (
                <RevealItem key={m.title}>
                  <DepthCard
                    glow={accent}
                    intensity={5}
                    lift={12}
                    className="h-full rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2"
                  >
                    <div data-depth className="relative flex h-full flex-col">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                          {m.num}
                        </span>
                        {"note" in m && m.note && (
                          <span
                            className="rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em]"
                            style={{ borderColor: accent, color: accent }}
                          >
                            {m.note}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 font-display text-lg leading-snug tracking-[-0.02em]">
                        {m.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-mute">{m.body}</p>
                      {m.items.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-line pt-4">
                          {m.items.map((it) => (
                            <li key={it} className="flex gap-2.5 text-[13px] text-mute">
                              <span
                                aria-hidden
                                className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full"
                                style={{ background: accent }}
                              />
                              {it}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </DepthCard>
                </RevealItem>
              ))}
            </RevealGroup>

            {/* ---- the argument ---- */}
            <Reveal className="mt-10">
              <DepthCard
                glow={accent}
                intensity={3}
                lift={8}
                className="rounded-2xl border border-line bg-canvas/80 p-7 backdrop-blur-sm lg:p-8"
              >
                <div data-depth>
                  <Eyebrow>{index === 1 ? "What it stops" : "The difference"}</Eyebrow>
                  <h3 className="mt-5 font-display text-xl leading-snug tracking-[-0.025em] lg:text-2xl">
                    {chapter.differenceTitle}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-mute">
                    {chapter.differenceBody}
                  </p>

                  <ul className="mt-7 grid gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-2">
                    {chapter.points.map((p) => (
                      <li key={p.title} className="group/point">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden
                            className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover/point:scale-150"
                            style={{ background: accent }}
                          />
                          <h4 className="font-display text-[15px] font-bold tracking-[-0.015em]">
                            {p.title}
                          </h4>
                        </div>
                        <p className="mt-1.5 pl-4 text-[13px] leading-relaxed text-mute">
                          {p.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </DepthCard>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}

export default function Chapters() {
  return (
    <>
      {CHAPTERS.map((c, i) => (
        <Chapter key={c.id} chapter={c} index={i} />
      ))}
    </>
  );
}
