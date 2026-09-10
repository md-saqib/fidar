"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import PlaneDeck from "./PlaneDeck";
import PlaneFigure from "./planeFigures";
import { scrollToY } from "@/lib/lenis";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { useTheme } from "@/lib/useTheme";
import Reveal from "../motion/Reveal";
import ScrambleText from "../motion/ScrambleText";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const PLANES = [
  {
    id: "veri5",
    audience: "Your customers",
    ramp: 0,
    name: "Veri5",
    plane: "Authentication",
    /** what the panel draws, in three words — it names the figure on stage */
    figure: "A challenge dial",
    lead: "Customer authentication and transaction trust for banking, wallets and payments.",
    detail:
      "Verify the real customer, the trusted device and the intended transaction before trust is granted — not a reusable secret that anyone can phish, buy or replay.",
    points: [
      "Phishing-resistant by design",
      "Post-quantum ready",
      "Assurance at the transaction, not the login",
    ],
    href: "/platform/veri5",
  },
  {
    id: "identi5",
    audience: "Your workforce",
    ramp: 1,
    name: "Identi5",
    plane: "Identity",
    figure: "A braced structure",
    lead: "Human identity and governance — IAM, IGA, lifecycle and access policy.",
    detail:
      "Know who has access, why they have it, and whether they should still have it — with approvals, entitlements and certifications in one operating model.",
    points: [
      "SSO and phishing-resistant MFA",
      "Joiner, mover, leaver lifecycle",
      "Access reviews and certification",
    ],
    href: "/platform/identi5",
  },
  {
    id: "gatei5",
    audience: "Your workforce",
    ramp: 3,
    name: "Gatei5",
    plane: "Access",
    figure: "A woven membrane",
    lead: "Zero Trust access for modern, legacy and OT applications.",
    detail:
      "Make every access request earn trust continuously — identity, device posture and policy checked at the door, without changing a line of application code.",
    points: [
      "Web, SaaS and legacy client-server",
      "RDP, SSH and OT paths",
      "Continuous posture, not a one-time check",
    ],
    href: "/platform/gatei5",
  },
  {
    id: "agenti5",
    audience: "Your AI",
    ramp: 4,
    name: "Agenti5",
    plane: "Autonomy",
    figure: "Authority, branching",
    lead: "Agentic identity, runtime governance, action proof and optimization.",
    detail:
      "Know which agent is acting, under whose authority, against which policy — and hold signed, attributable proof of what it actually did.",
    points: [
      "An identity for every agent",
      "Policy at the moment of action",
      "Signed, attributable proof",
    ],
    href: "/platform/agenti5",
  },
] as const;

type Plane = (typeof PLANES)[number];

/** a plane's colour, as the token the ramp is actually defined in */
const rampVar = (i: number) => `var(--brand-${i + 1})`;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** holds a card square to the front for most of its dwell, then swings fast */
const snapToPlane = (t: number) => {
  const i = Math.round(t);
  const d = t - i;
  return i + (Math.sign(d) * Math.min(1, Math.abs(d) * 2) ** 2.2) / 2;
};

/** The section's own words. One definition, read by both layouts. */
const HEAD = {
  eyebrow: "How Fidar fits",
  line1: "One trust architecture.",
  line2: "Different trust problems.",
  description:
    "Customers, employees and AI agents require different controls. Fidar gives each a purpose-built security plane without fragmenting the trust model underneath.",
};

const DWELL_SVH = 92;
const RUNOUT_SVH = 44;

const OPENING_OUT = 0.085;

export default function Planes() {
  const trackRef = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const scrolled = useStageIndex(scrollYProgress, PLANES.length);

  const [inView, setInView] = useState(0);
  const entriesRef = useRef<(HTMLDivElement | null)[]>([]);

  const active = pinned ? scrolled : inView;

  // `flow` is linear so the figures keep drawing; `focus` snaps so the deck never lags the words
  const flow = useMotionValue(0);
  const focus = useMotionValue(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!pinned) return;
    const t = p * PLANES.length - 0.4;
    flow.set(t);
    focus.set(snapToPlane(t));
  });

  const select = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!pinned || !el) {
        setInView(i);
        entriesRef.current[i]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
      const top = el.getBoundingClientRect().top + window.scrollY;
      const scrollable = el.offsetHeight - window.innerHeight;
      scrollToY(top + ((i + 0.5) / PLANES.length) * scrollable);
    },
    [pinned],
  );

  return (
    <div
      className="stage-surface relative"
      data-dark-stage={dark ? "" : undefined}
    >
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 z-0 h-svh w-full"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(46rem 36rem at 66% 48%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 70%), radial-gradient(38rem 30rem at 4% 92%, color-mix(in srgb, var(--brand-5) calc(var(--wash-2) * 0.75), transparent), transparent 68%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-radial-gradient(circle at 66% 48%, var(--room-line) 0 1px, transparent 1px 132px)",
            maskImage:
              "radial-gradient(52% 60% at 66% 48%, black, transparent 74%)",
            WebkitMaskImage:
              "radial-gradient(52% 60% at 66% 48%, black, transparent 74%)",
          }}
        />
      </div>

      <div className="relative z-10 -mt-[100svh]">
        {/* ---------- the stage ---------- */}
        <section
          ref={trackRef}
          className="relative"
          style={
            pinned
              ? { height: `${PLANES.length * DWELL_SVH + RUNOUT_SVH}svh` }
              : undefined
          }
        >
          {pinned ? (
            <PinnedStage
              progress={scrollYProgress}
              focus={focus}
              flow={flow}
              active={active}
              onSelect={select}
            />
          ) : (
            <PlaneLedger
              active={active}
              onActive={setInView}
              entriesRef={entriesRef}
              reduced={Boolean(reduced)}
            />
          )}
        </section>

        {/* ---------- the foot ---------- */}
        <section className="border-t border-line py-16 lg:py-20">
          <Shell className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <Reveal mode="fade">
              <p className="flex items-center gap-3 text-base text-mute lg:text-lg">
                <span
                  aria-hidden
                  className="h-2 w-2 shrink-0 rotate-45"
                  style={{ background: "var(--brand-gradient)" }}
                />
                All four run on one cryptographic core.
              </p>
            </Reveal>
            <Reveal mode="fade" delay={120}>
              <ArrowLink href="/platform">
                See how the proof layer works
              </ArrowLink>
            </Reveal>
          </Shell>
        </section>
      </div>
    </div>
  );
}

function SectionHead({ onStage = false }: { onStage?: boolean }) {
  return (
    <div
      className={
        onStage ? "grid max-w-[46rem] grid-cols-1 gap-5" : "pb-9 pt-24"
      }
    >
      <div>
        <Reveal mode="fade">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
        </Reveal>
        <h2
          className="mt-4 font-display font-bold leading-[1.04] tracking-[-0.04em]"
          style={{
            fontSize: onStage
              ? "clamp(1.75rem, min(3.4vw, 6svh), 3.25rem)"
              : "var(--text-display)",
          }}
        >
          <span className="block">
            <SplitText text={HEAD.line1} />
          </span>
          <span className="block">
            <SplitText
              text={HEAD.line2}
              delay={0.15}
              wordClassName="brand-text"
            />
          </span>
        </h2>
      </div>

      <div className={onStage ? undefined : "mt-6"}>
        <Reveal delay={200}>
          <p className="max-w-md text-sm leading-relaxed text-mute">
            {HEAD.description}
          </p>
        </Reveal>
      </div>
    </div>
  );
}

function PinnedStage({
  progress,
  focus,
  flow,
  active,
  onSelect,
}: {
  progress: MotionValue<number>;
  focus: MotionValue<number>;
  flow: MotionValue<number>;
  active: number;
  onSelect: (i: number) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const arrived = useInView(stageRef, { amount: 0.4 });

  return (
    <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
      {/* the opening beat, and its own ground, which leaves when it does */}
      <StageOpening progress={progress} />

      <Shell className="relative flex h-full flex-col">
        <div className="grid min-h-0 flex-1 grid-cols-12 items-center gap-x-10 pt-[clamp(4.5rem,11svh,7rem)]">
          <div className="col-span-12 grid grid-cols-1 grid-rows-1 lg:col-span-5">
            {PLANES.map((plane, i) => (
              <StageChapter
                key={plane.id}
                plane={plane}
                index={i}
                live={i === active && arrived}
                progress={progress}
              />
            ))}
          </div>

          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <PlaneDeck
              planes={PLANES}
              focus={focus}
              flow={flow}
              active={active}
              onSelect={onSelect}
              className="h-[min(58svh,30rem)] w-full"
            />
          </div>
        </div>

        <div className="shrink-0 pb-[clamp(1.6rem,4svh,2.5rem)]">
          <PlaneRail progress={progress} onSelect={onSelect} />
        </div>
      </Shell>
    </div>
  );
}

function StageOpening({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.015, OPENING_OUT], [1, 0]);
  const y = useTransform(progress, [0.015, OPENING_OUT], [0, -56]);
  const blurPx = useTransform(progress, [0.015, OPENING_OUT], [0, 8]);
  const filter = useMotionTemplate`blur(${blurPx}px)`;
  const visibility = useTransform(opacity, (o) =>
    o < 0.02 ? "hidden" : "visible",
  );

  return (
    <motion.div
      style={{ opacity, visibility }}
      className="pointer-events-none absolute inset-0 z-10"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(64% 60% at 2% 4%, rgba(var(--room-rgb),0.94) 0%, rgba(var(--room-rgb),0.52) 48%, rgba(var(--room-rgb),0) 100%)",
        }}
      />
      <Shell className="relative flex h-full flex-col">
        <motion.div
          style={{ y, filter }}
          className="pt-[clamp(5.5rem,13svh,8.5rem)]"
        >
          <SectionHead onStage />
        </motion.div>
      </Shell>
    </motion.div>
  );
}

function StageChapter({
  plane,
  index,
  live,
  progress,
}: {
  plane: Plane;
  index: number;
  live: boolean;
  progress: MotionValue<number>;
}) {
  const span = 1 / PLANES.length;
  const from = index * span;
  const to = (index + 1) * span;
  const first = index === 0;
  const last = index === PLANES.length - 1;

  const HALF = 0.025;

  const CLOSE_IN = 0.05;

  const ramps = (p: number) => ({
    arrive: first
      ? clamp01((p - OPENING_OUT) / 0.05)
      : clamp01((p - (from - HALF)) / HALF),
    stay: last
      ? clamp01((1 - CLOSE_IN - p) / 0.04)
      : clamp01((to - HALF - p) / HALF),
  });

  const opacity = useTransform(progress, (p) => {
    const { arrive, stay } = ramps(p);
    return Math.min(arrive, stay);
  });

  const y = useTransform(progress, (p) => {
    const { arrive, stay } = ramps(p);
    return (1 - arrive) * 22 - (1 - stay) * 18;
  });

  const visibility = useTransform(opacity, (o) =>
    o < 0.02 ? "hidden" : "visible",
  );

  return (
    <motion.article
      style={{ opacity, y, visibility }}
      aria-hidden={!live}
      className="col-start-1 row-start-1 self-center will-change-[opacity,transform]"
    >
      <div>
        <span className="flex items-center gap-4 font-mono text-[11px] tracking-[0.24em] text-faint">
          {String(index + 1).padStart(2, "0")}
          <span className="text-faint/50">
            / {String(PLANES.length).padStart(2, "0")}
          </span>
          <span
            aria-hidden
            className="h-px w-10 rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${rampVar(plane.ramp)})`,
            }}
          />
          <span className="uppercase text-mute">
            {live ? (
              <ScrambleText text={plane.audience} speed={18} />
            ) : (
              plane.audience
            )}
          </span>
        </span>

        <h3
          className="mt-[clamp(1rem,2.2svh,1.6rem)] font-display font-bold leading-[0.9] tracking-[-0.05em]"
          style={{ fontSize: "clamp(2.25rem, min(4.4vw, 8svh), 4.25rem)" }}
        >
          <span className="brand-text">{plane.name}</span>
        </h3>

        <p className="mt-[clamp(0.75rem,1.6svh,1.15rem)] flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.3em] text-ink">
          {plane.plane}
          <span aria-hidden className="h-px w-5 bg-line-2" />
          <span className="tracking-[0.2em] text-faint">{plane.figure}</span>
        </p>

        <p className="mt-[clamp(1.15rem,2.6svh,1.8rem)] max-w-[38ch] font-display text-[clamp(1.0625rem,1.35vw,1.3125rem)] font-medium leading-[1.45] tracking-[-0.02em] text-ink">
          {plane.lead}
        </p>

        <ul className="mt-[clamp(1.2rem,2.8svh,1.9rem)] space-y-[clamp(0.5rem,1.2svh,0.8rem)] border-t border-line pt-[clamp(1rem,2.2svh,1.5rem)]">
          {plane.points.map((point, i) => (
            <li key={point} className="flex items-baseline gap-2.5">
              <span
                aria-hidden
                className="font-mono text-[9px] tracking-[0.18em]"
                style={{ color: rampVar(plane.ramp) }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[12.5px] leading-snug text-mute">
                {point}
              </span>
            </li>
          ))}
        </ul>

        <Link
          href={plane.href}
          tabIndex={live ? undefined : -1}
          className="group/link pointer-events-auto mt-[clamp(1.3rem,3svh,2.1rem)] inline-flex items-center gap-3 text-sm font-medium text-ink"
        >
          <span
            aria-hidden
            className="flex h-6 w-6 items-center justify-center rounded-full border border-line-2 transition-colors duration-300 group-hover/link:border-ink/60"
          >
            <span className="transition-transform duration-300 group-hover/link:translate-x-[2px]">
              →
            </span>
          </span>
          Explore {plane.name}
        </Link>
      </div>
    </motion.article>
  );
}

function PlaneRail({
  progress,
  onSelect,
}: {
  progress: MotionValue<number>;
  onSelect: (i: number) => void;
}) {
  const caret = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <div className="relative">
      <motion.span
        aria-hidden
        style={{ left: caret }}
        className="absolute -top-3 hidden -translate-x-1/2 flex-col items-center gap-1 lg:flex"
      >
        <span className="block h-1.5 w-1.5 rotate-45 bg-ink" />
        <span className="block h-1.5 w-px bg-ink/40" />
      </motion.span>

      <ul className="pointer-events-auto grid grid-cols-4 gap-4">
        {PLANES.map((plane, i) => (
          <RailSegment
            key={plane.id}
            plane={plane}
            index={i}
            count={PLANES.length}
            progress={progress}
            onSelect={() => onSelect(i)}
          />
        ))}
      </ul>
    </div>
  );
}

function RailSegment({
  plane,
  index,
  count,
  progress,
  onSelect,
}: {
  plane: Plane;
  index: number;
  count: number;
  progress: MotionValue<number>;
  onSelect: () => void;
}) {
  const local = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, p * count - index)),
  );
  /** how near the caret is to this segment's own stretch of the rail, 0→1 */
  const heat = useTransform(progress, (p) =>
    Math.max(0, 1 - Math.abs(p * count - (index + 0.5)) / 1.1),
  );
  const nameOpacity = useTransform(heat, [0, 1], [0.42, 1]);
  const metaOpacity = useTransform(heat, [0, 1], [0.3, 0.82]);
  const markScale = useTransform(heat, [0, 1], [0.5, 1]);

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="group block w-full text-left"
      >
        <span className="block h-px w-full bg-line">
          <motion.span
            className="block h-px origin-left"
            style={{ scaleX: local, background: rampVar(plane.ramp) }}
          />
        </span>

        <span className="mt-3 flex items-baseline gap-2">
          <motion.span
            style={{ opacity: metaOpacity }}
            className="font-mono text-[10px] tracking-[0.18em] text-ink"
          >
            {String(index + 1).padStart(2, "0")}
          </motion.span>
          <motion.span
            aria-hidden
            style={{
              scale: markScale,
              opacity: heat,
              background: rampVar(plane.ramp),
            }}
            className="h-[5px] w-[5px] shrink-0 self-center rounded-full"
          />
          <motion.span
            style={{ opacity: nameOpacity }}
            className="font-display text-sm font-medium text-ink group-hover:opacity-100"
          >
            {plane.name}
          </motion.span>
        </span>

        <motion.span
          style={{ opacity: metaOpacity }}
          className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
        >
          {plane.plane}
        </motion.span>
      </button>
    </li>
  );
}

function PlaneReadout({
  plane,
  index,
  live,
  panel,
}: {
  plane: Plane;
  index: number;
  live: boolean;
  /** the figure, where the layout has no separate stage for it */
  panel?: React.ReactNode;
}) {
  return (
    <>
      <span className="flex items-center gap-3">
        <span className="font-mono text-[11px] tracking-[0.2em] text-faint">
          {String(index + 1).padStart(2, "0")}
          <span className="text-faint/50">
            {" "}
            / {String(PLANES.length).padStart(2, "0")}
          </span>
        </span>
        <span
          aria-hidden
          className="h-px w-10 rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${rampVar(plane.ramp)})`,
          }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
          {live ? (
            <ScrambleText text={plane.audience} speed={18} />
          ) : (
            plane.audience
          )}
        </span>
      </span>

      <h3 className="mt-6 font-display text-[clamp(2.6rem,11vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.05em]">
        <span className="brand-text">{plane.name}</span>
      </h3>

      <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.28em] text-mute">
        {plane.plane}
        <span aria-hidden className="h-px w-5 bg-line-2" />
        <span className="tracking-[0.2em] text-faint">{plane.figure}</span>
      </p>

      {panel}

      <p className="mt-7 max-w-md font-display text-[clamp(1.1rem,1.5vw,1.4rem)] font-medium leading-[1.45] tracking-[-0.02em] text-ink">
        {plane.lead}
      </p>

      <p className="mt-5 max-w-md text-[15px] leading-[1.75] text-mute">
        {plane.detail}
      </p>

      <ul className="mt-8 border-t border-line">
        {plane.points.map((point, i) => (
          <li
            key={point}
            className="flex items-baseline gap-4 border-b border-line py-4 text-sm leading-relaxed text-mute"
          >
            <span
              aria-hidden
              className="font-mono text-[9px] tracking-[0.18em]"
              style={{ color: rampVar(plane.ramp) }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            {point}
          </li>
        ))}
      </ul>

      <Link
        href={plane.href}
        className="group/link mt-8 inline-flex items-center gap-3 text-sm font-medium text-ink"
      >
        <span
          aria-hidden
          className="flex h-6 w-6 items-center justify-center rounded-full border border-line-2 transition-colors duration-300 group-hover/link:border-ink/60"
        >
          <span className="transition-transform duration-300 group-hover/link:translate-x-[2px]">
            →
          </span>
        </span>
        Explore {plane.name}
      </Link>
    </>
  );
}

function PlaneLedger({
  active,
  onActive,
  entriesRef,
  reduced,
}: {
  active: number;
  onActive: (i: number) => void;
  entriesRef: React.RefObject<(HTMLDivElement | null)[]>;
  reduced: boolean;
}) {
  useEffect(() => {
    const entries = (entriesRef.current ?? []).filter(
      Boolean,
    ) as HTMLDivElement[];
    if (!entries.length) return;

    const io = new IntersectionObserver(
      (observed) => {
        for (const entry of observed) {
          if (!entry.isIntersecting) continue;
          const i = entries.indexOf(entry.target as HTMLDivElement);
          if (i >= 0) onActive(i);
        }
      },
      { rootMargin: "-46% 0px -46% 0px", threshold: 0 },
    );

    entries.forEach((entry) => io.observe(entry));
    return () => io.disconnect();
  }, [entriesRef, onActive]);

  return (
    <Shell className="pb-4">
      <SectionHead />

      <div className="mt-2">
        {PLANES.map((plane, i) => (
          <div
            key={plane.id}
            ref={(el) => {
              if (entriesRef.current) entriesRef.current[i] = el;
            }}
          >
            <Reveal delay={reduced ? 0 : i * 40} amount={0.15}>
              <article
                className="relative border-t border-line py-9 pl-5 transition-colors duration-500 sm:pl-6 sm:py-10"
                style={{
                  borderTopColor:
                    i === active ? rampVar(plane.ramp) : undefined,
                }}
              >
                <span
                  aria-hidden
                  className="absolute bottom-7 left-0 top-7 w-px transition-colors duration-500"
                  style={{
                    background:
                      i === active
                        ? `linear-gradient(180deg, ${rampVar(plane.ramp)}, transparent)`
                        : "var(--line)",
                  }}
                />
                <PlaneReadout
                  plane={plane}
                  index={i}
                  live={i === active}
                  panel={<PlanePanel plane={plane} live={i === active} />}
                />
              </article>
            </Reveal>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/** the deck card, unstacked — one figure per entry, looping while it is on screen */
function PlanePanel({ plane, live }: { plane: Plane; live: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  // the accent marks the entry being read; the figure runs for anything visible
  const onScreen = useInView(ref, { amount: 0.35 });
  const accent = rampVar(plane.ramp);

  return (
    <div
      ref={ref}
      className="relative mt-7 overflow-hidden rounded-[1.35rem] border bg-canvas-2 p-5 transition-colors duration-500 sm:p-6"
      style={{ borderColor: live ? accent : "var(--line)" }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: live ? 1 : 0,
          background: `radial-gradient(70% 55% at 50% 45%, color-mix(in srgb, ${accent} calc(30% * var(--bloom)), transparent), transparent 72%)`,
        }}
      />

      <PlaneFigure
        id={plane.id}
        color={accent}
        live={onScreen}
        loop
        className="relative mx-auto h-auto w-full max-w-[15rem]"
      />
    </div>
  );
}
