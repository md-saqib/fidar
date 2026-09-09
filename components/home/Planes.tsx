"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { scrollToY } from "@/lib/lenis";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { useTheme } from "@/lib/useTheme";
import Reveal from "../motion/Reveal";
import ScrambleText from "../motion/ScrambleText";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

/**
 * WebGL, so: never on the server, and split out of the main bundle. `three` is
 * the heaviest thing on the site after the hero video, and no visitor should
 * pay for it before they scroll to it. The placeholder holds the frame at the
 * right size and carries the ramp, so nothing jumps when the scene lands.
 */
const PlaneInstrumentGL = dynamic(() => import("./PlaneInstrumentGL"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        aria-hidden
        className="aspect-square w-1/4 rounded-full opacity-20 blur-[80px]"
        style={{ background: "var(--brand-gradient)" }}
      />
    </div>
  ),
});

/**
 * The four security planes, in the order the client's own architecture reads
 * them: customers, then workforce, then AI.
 *
 * `ramp` picks the plane's stop on the brand gradient, so each owns a colour
 * without introducing one. It is an index rather than a colour so that the one
 * definition in globals.css is what the ring, the readout and the rail all
 * resolve against.
 */
const PLANES = [
  {
    id: "veri5",
    audience: "Your customers",
    ramp: 0,
    name: "Veri5",
    plane: "Authentication",
    /** what the ring is, in three words — it labels the geometry on stage */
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

/** what the instrument needs, and nothing else */
const RINGS = PLANES.map(({ id, name, plane, ramp }) => ({ id, name, plane, ramp }));

/** a plane's colour, as the token the ramp is actually defined in */
const rampVar = (i: number) => `var(--brand-${i + 1})`;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** The section's own words. One definition, read by both layouts. */
const HEAD = {
  eyebrow: "How Fidar fits",
  line1: "One trust architecture.",
  line2: "Different trust problems.",
  description:
    "Customers, employees and AI agents require different controls. Fidar gives each a purpose-built security plane without fragmenting the trust model underneath.",
};

/**
 * How much scroll each plane gets to itself, plus the run-out.
 *
 * The run-out is not a fifth chapter — the fourth plane is still being read
 * through it. It is the room the instrument needs to come together into one
 * object before the pin releases, and cutting it is what would turn the
 * sequence back into four slides with a jump at the end.
 */
const DWELL_SVH = 92;
const RUNOUT_SVH = 44;

/**
 * The four planes, as one instrument that scroll rebuilds.
 *
 * The section has to say that these are not four products but four faces of
 * one architecture, and a grid of four cards says the opposite. So there is one
 * object on stage for the whole section, and scroll does not *select* between
 * states of it — scroll *is* the transformation. Four rings, a core and a
 * boundary move continuously through five arrangements: nested and compact,
 * expanded into layers, squared up against a boundary, breaking symmetry, and
 * finally converging on one axis as an armillary with every layer lit at once.
 * Nothing cuts, nothing is rebuilt, and scrolling back up runs the entire
 * transformation backwards. See instrumentGeometry.ts for the keyframes and
 * PlaneInstrumentGL for what reads them.
 *
 * The stage is split rather than stacked: the reading is a column down the
 * left and the instrument has the rest of the frame to itself. It used to be
 * one composition — the plane's name set at display size over the middle of
 * the object, its terms banded along the foot — and that is what made the
 * section unreadable. A name that size and a three-column band both grow into
 * the same middle of the screen, so on anything shorter than a large desktop
 * they simply landed on top of each other. Two columns cannot do that: the
 * words are one flow in one place, and the object is never underneath them.
 *
 * The head goes *with* it. The section's statement and its description used to
 * be a band above the track, which meant that by the time the pin took hold
 * they had scrolled away and the four planes were being read with no claim
 * over them. They are now the top of the stage itself, held for the whole pin,
 * so the argument and its evidence are on screen together.
 *
 * The words are driven by the same number as the instrument, so the copy hands
 * over on scroll position rather than being swapped at a threshold. Stop
 * between two planes and you are between them — which is what stops a pinned
 * section reading as a stack of slides.
 *
 * The whole chapter follows the theme now: `stage-surface` is the deep stage in
 * dark and paper in light, the room's wash and graticule are drawn from
 * `--wash-*` and `--room-line`, and the scrim that puts ground under the
 * reading fades `--room-rgb` rather than a hardcoded near-black. The instrument
 * itself flips in its shaders — see `paper` in PlaneInstrumentGL.
 *
 * Desktop pins. Below `lg` the pin is dropped — see `usePinnedMotion` — and the
 * instrument stays in view above a ledger of the four planes, moving through
 * the same sequence as each one is read.
 */
export default function Planes() {
  const trackRef = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();
  // Only for `data-dark-stage` below: everything else in this file themes
  // itself in CSS, and the instrument reads the theme itself because its
  // palette lives in shaders rather than in variables.
  const dark = useTheme() === "dark";

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const scrolled = useStageIndex(scrollYProgress, PLANES.length);

  // Off the pin there is no scroll track driving the instrument, so the ledger
  // entries themselves say which plane is live — whichever one is crossing the
  // middle of the screen. See the observer in <PlaneLedger>.
  const [inView, setInView] = useState(0);
  const entriesRef = useRef<(HTMLDivElement | null)[]>([]);

  const active = pinned ? scrolled : inView;

  /**
   * The one number the whole section runs on.
   *
   * A ref rather than state: the instrument reads it once per frame inside its
   * own loop, so scrolling four hundred viewport heights costs React exactly
   * nothing. Under the pin it is raw scroll position. Off it, where there is no
   * track to scrub, it is the plane being read — and the scene eases toward it
   * rather than snapping, which keeps the same transformation, just paced by
   * the entries instead of by the pixel.
   */
  const progressRef = useRef(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (pinned) progressRef.current = p;
  });

  useEffect(() => {
    if (!pinned) progressRef.current = (inView + 0.5) / PLANES.length;
  }, [pinned, inView]);

  /**
   * Choosing a plane, from the rail or from the instrument itself.
   *
   * Under the pin, selection *is* scroll position — so a click scrolls, and the
   * state follows from that rather than being set behind the scroll's back and
   * then immediately overwritten by it.
   */
  const select = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!pinned || !el) {
        setInView(i);
        entriesRef.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      // `offsetTop` is measured from the offset parent, which here is the
      // wrapper the whole chapter is positioned in — not the document. Off the
      // top of the page that reads the same and hides the bug; anywhere below
      // it, a click scrolls to a point some thousands of pixels too high.
      const top = el.getBoundingClientRect().top + window.scrollY;
      const scrollable = el.offsetHeight - window.innerHeight;
      scrollToY(top + ((i + 0.5) / PLANES.length) * scrollable);
    },
    [pinned],
  );

  return (
    <div className="stage-surface relative" data-dark-stage={dark ? "" : undefined}>
      {/* ---------- the room ----------
          One viewport-sized layer, stuck to the top, behind the whole chapter.
          Sticky rather than stretched: a gradient scaled over 400svh of track
          is a smear, whereas one that stays the size of the screen is a room
          you are moving through. The concentric rings are the instrument's own
          graticule continued past its edge, so the object has somewhere to be
          rather than floating on black — and both are centred where the
          instrument now actually is, off to the right of the reading. The
          negative margin below pulls the content back over it, so the layer
          costs no layout height. */}
      <div aria-hidden className="pointer-events-none sticky top-0 z-0 h-svh w-full">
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
            maskImage: "radial-gradient(52% 60% at 66% 48%, black, transparent 74%)",
            WebkitMaskImage: "radial-gradient(52% 60% at 66% 48%, black, transparent 74%)",
          }}
        />
      </div>

      <div className="relative z-10 -mt-[100svh]">
        {/* ---------- the stage ---------- */}
        <section
          ref={trackRef}
          className="relative"
          style={
            pinned ? { height: `${PLANES.length * DWELL_SVH + RUNOUT_SVH}svh` } : undefined
          }
        >
          {pinned ? (
            <PinnedStage
              progress={scrollYProgress}
              progressRef={progressRef}
              active={active}
              onSelect={select}
            />
          ) : (
            <PlaneLedger
              active={active}
              onActive={setInView}
              onSelect={select}
              entriesRef={entriesRef}
              progressRef={progressRef}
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
              <ArrowLink href="/platform">See how the proof layer works</ArrowLink>
            </Reveal>
          </Shell>
        </section>
      </div>
    </div>
  );
}

/**
 * The section's statement and its description.
 *
 * `onStage` is the pinned reading, where this is the top band of the stage
 * itself rather than a section above it — so it is set two-up and sized off the
 * viewport's *height* as well as its width. It has to share one screen with a
 * plane's full terms and a rail, and a statement that is magnificent on a large
 * monitor is exactly what pushes the reading off the bottom of a laptop.
 */
function SectionHead({ onStage = false }: { onStage?: boolean }) {
  return (
    <div
      className={
        onStage
          ? "grid shrink-0 grid-cols-12 items-end gap-10 border-b border-line pb-[clamp(0.85rem,2svh,1.5rem)] pt-[clamp(4.25rem,10svh,6.5rem)]"
          : "pb-9 pt-24"
      }
    >
      <div className={onStage ? "col-span-7" : undefined}>
        <Reveal mode="fade">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
        </Reveal>
        <h2
          className="mt-4 font-display font-bold leading-[1.04] tracking-[-0.04em]"
          style={{
            fontSize: onStage
              ? "clamp(1.5rem, min(2.7vw, 4.6svh), 2.6rem)"
              : "var(--text-display)",
          }}
        >
          <span className="block">
            <SplitText text={HEAD.line1} />
          </span>
          <span className="block">
            <SplitText text={HEAD.line2} delay={0.15} wordClassName="brand-text" />
          </span>
        </h2>
      </div>

      <div className={onStage ? "col-span-5" : "mt-6"}>
        <Reveal delay={200}>
          <p className="max-w-md text-sm leading-relaxed text-mute">{HEAD.description}</p>
        </Reveal>
      </div>
    </div>
  );
}

/**
 * The pinned stage: head across the top, the reading down the left, the
 * instrument in the rest of the frame, the rail along the foot.
 *
 * The instrument is full-bleed rather than boxed into its half — `bias` pushes
 * it clear of the reading and `fade` dissolves its near edge into the column,
 * so it stays an object in a room instead of a diagram in a panel, and no ring
 * has to stop at a border the eye can see.
 *
 * All four chapters are mounted at once in one grid cell and handed over on
 * scroll position, rather than one being swapped for another at a threshold.
 * Two things follow: the transition is reversible and stops wherever the scroll
 * stops, like everything else in the section — and there is a real moment where
 * one plane is leaving and the next arriving, which is what a pinned sequence
 * should feel like.
 */
function PinnedStage({
  progress,
  progressRef,
  active,
  onSelect,
}: {
  progress: MotionValue<number>;
  progressRef: React.RefObject<number>;
  active: number;
  onSelect: (i: number) => void;
}) {
  return (
    <div className="sticky top-0 h-svh overflow-hidden">
      <div className="absolute inset-0">
        <PlaneInstrumentGL
          planes={RINGS}
          progressRef={progressRef}
          active={active}
          onSelect={onSelect}
          bias={2.8}
          lift={-0.5}
          fade
          className="h-full w-full"
        />
      </div>

      {/* Type sits on a lit object, so it needs ground to sit on: a wash down
          the reading side that runs out before the instrument, one across the
          head — which is two-up and so has its description out over the object
          — and a shallower one along the foot for the rail. All soft enough to
          read as the room's own falloff rather than as panels laid over it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(var(--room-rgb),0.92) 0%, rgba(var(--room-rgb),0.82) 30%, rgba(var(--room-rgb),0) 58%), linear-gradient(to bottom, rgba(var(--room-rgb),0.78) 0, rgba(var(--room-rgb),0.4) 13rem, transparent 21rem), linear-gradient(to top, rgba(var(--room-rgb),0.9) 3rem, rgba(var(--room-rgb),0.3) 9rem, transparent 16rem)",
        }}
      />

      {/* `pointer-events-none` on the frame, restored on the things that are
          actually controls, so the instrument keeps the whole frame to hover
          and select through — including the part a column of type sits over. */}
      <Shell className="pointer-events-none relative flex h-full flex-col">
        <SectionHead onStage />

        <div className="grid min-h-0 flex-1 grid-cols-12 gap-10">
          {/* One cell, four chapters taking turns in it. See StageChapter: this
              is the whole reason the copy can no longer land on itself. */}
          <div className="col-span-5 grid min-h-0 grid-cols-1 grid-rows-1 items-center xl:col-span-4">
            {PLANES.map((plane, i) => (
              <StageChapter
                key={plane.id}
                plane={plane}
                index={i}
                live={i === active}
                progress={progress}
              />
            ))}
          </div>
        </div>

        {/* ---------- the rail ----------
            Four graduated segments across the foot of the stage, filling as
            their plane is read. All four names are always visible — the section
            used to show only the one you had scrolled to, which meant the
            product set was never on screen at once, on the page whose job is to
            say what Fidar is made of. */}
        <div className="shrink-0 pb-[clamp(1.1rem,2.8svh,1.75rem)]">
          <PlaneRail progress={progress} onSelect={onSelect} />
        </div>
      </Shell>
    </div>
  );
}

/**
 * One plane, on the pinned stage: a single column of type, top to bottom, in
 * the order it is read.
 *
 * All four occupy the same grid cell — `col-start-1 row-start-1` — so they are
 * one block of the layout that four sets of words take turns being, rather than
 * four absolutely-positioned pieces free to grow into each other. Nothing here
 * is placed by a percentage of the viewport, which is what the old centred name
 * and its foot band both were, and why they collided.
 */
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

  /**
   * How long one half of a handover takes, as a fraction of the whole track.
   *
   * A handover is two of these back to back — the outgoing chapter leaving over
   * the half before the boundary, the incoming one arriving over the half after
   * — so this is what a fade actually lasts. Over a track this long, a couple of
   * per cent is around sixty pixels of scroll: quick enough to be a handover
   * rather than a dissolve, slow enough not to read as a cut.
   */
  const HALF = 0.02;

  /**
   * The two ramps this chapter has, at track position `p`.
   *
   * `arrive` is 0 before it starts coming in and 1 once it is fully here;
   * `stay` is 1 while it is still here and 0 once it has fully left. The first
   * chapter has nothing to arrive from and the last nothing to leave for, so
   * each of those is simply pinned at 1.
   *
   * The windows are deliberately adjacent rather than shared: a chapter leaves
   * over the half *before* the boundary and the next arrives over the half
   * after it, so the outgoing one reaches zero exactly where the incoming one
   * leaves it. The column therefore clears and refills — it passes through
   * empty at the midpoint rather than dissolving one chapter into the other,
   * which is the point. Two paragraphs of different copy at half opacity on top
   * of each other is not a transition, it is a smear, and no arrangement of
   * these two ramps can ever put more than one chapter on the column at once.
   */
  const ramps = (p: number) => ({
    arrive: first ? 1 : clamp01((p - (from - HALF)) / HALF),
    stay: last ? 1 : clamp01((to - HALF - p) / HALF),
  });

  // Computed here rather than handed over as an input/output range, and that
  // is the whole point. Motion turns a range driven by `useScroll` into a
  // native scroll-linked animation — keyframes with offsets, handed to the
  // browser — and that is what threw "offsets must be monotonically
  // non-decreasing", and what then silently failed to apply on the first
  // chapter however the offsets were arranged, leaving it at full opacity over
  // whichever plane was actually being read. A function cannot be converted
  // into keyframes, so it is evaluated on every frame in JavaScript instead:
  // the same path the rail below has been running correctly all along.
  const opacity = useTransform(progress, (p) => {
    const { arrive, stay } = ramps(p);
    return Math.min(arrive, stay);
  });

  // the name travels a little further than the terms beneath it, so a chapter
  // arrives as one movement with depth in it rather than as a block sliding
  const y = useTransform(progress, (p) => {
    const { arrive, stay } = ramps(p);
    return (1 - arrive) * 26 - (1 - stay) * 22;
  });

  // Belt and braces: a chapter at zero opacity is out of the layout's way, but
  // it is still a page of text sitting on top of the one being read as far as
  // find-in-page and a screen reader are concerned.
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));

  return (
    <motion.article
      style={{ opacity, y, visibility }}
      aria-hidden={!live}
      className="col-start-1 row-start-1 self-center will-change-[opacity,transform]"
    >
      <span className="flex items-center gap-3 font-mono text-[11px] tracking-[0.24em] text-faint">
        {String(index + 1).padStart(2, "0")}
        <span className="text-faint/50">/ {String(PLANES.length).padStart(2, "0")}</span>
        <span
          aria-hidden
          className="h-px w-10 rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${rampVar(plane.ramp)})`,
          }}
        />
        <span className="uppercase text-mute">
          {live ? <ScrambleText text={plane.audience} speed={18} /> : plane.audience}
        </span>
      </span>

      {/* Sized off the *shorter* of width and height. The name has a column of
          terms and a rail under it that both have to survive, and a name set
          off width alone is what swallows a laptop whole. */}
      <h3
        className="mt-[clamp(0.5rem,1.2svh,0.9rem)] font-display font-bold leading-[0.88] tracking-[-0.05em]"
        style={{ fontSize: "clamp(2.25rem, min(4.4vw, 8svh), 4.5rem)" }}
      >
        <span className="brand-text">{plane.name}</span>
      </h3>

      {/* The plane, and the one line that ties the words to the object: the
          shape turning on stage is this plane's argument, and saying so is what
          stops the instrument reading as decoration beside the type. */}
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.3em] text-ink">
        {plane.plane}
        <span aria-hidden className="h-px w-5 bg-line-2" />
        <span className="tracking-[0.2em] text-faint">{plane.figure}</span>
      </p>

      <p className="mt-[clamp(0.9rem,2.2svh,1.5rem)] max-w-[34ch] font-display text-[clamp(1rem,1.3vw,1.25rem)] font-medium leading-[1.32] tracking-[-0.02em] text-ink">
        {plane.lead}
      </p>

      <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-mute">{plane.detail}</p>

      {/* a numbered ledger rather than a bulleted list — these are the
          specification of a plane, and a list of ticks reads as marketing where
          a ledger reads as terms */}
      <ul className="mt-[clamp(0.9rem,2.2svh,1.4rem)] border-t border-line">
        {plane.points.map((point, i) => (
          <li
            key={point}
            className="flex items-baseline gap-3 border-b border-line py-[clamp(0.35rem,0.95svh,0.6rem)] text-sm text-mute"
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
        tabIndex={live ? undefined : -1}
        className="group/link pointer-events-auto mt-[clamp(0.8rem,1.9svh,1.25rem)] inline-flex items-center gap-2.5 text-sm font-medium text-ink"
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
    </motion.article>
  );
}

/**
 * The rail along the foot of the stage.
 *
 * A timeline for the instrument rather than a row of tabs. Each segment fills
 * with progress *within its own plane*, so the rail answers both "which one is
 * this" and "how much of this is left" — the question a pinned section is
 * always being asked. Nothing here snaps: brightness is a continuous function
 * of how close the caret is, so the emphasis travels along the rail at exactly
 * the speed the geometry is transforming.
 */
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
  const local = useTransform(progress, (p) => Math.min(1, Math.max(0, p * count - index)));
  /** how near the caret is to this segment's own stretch of the rail, 0→1 */
  const heat = useTransform(progress, (p) =>
    Math.max(0, 1 - Math.abs(p * count - (index + 0.5)) / 1.1),
  );
  const nameOpacity = useTransform(heat, [0, 1], [0.42, 1]);
  const metaOpacity = useTransform(heat, [0, 1], [0.3, 0.82]);
  const markScale = useTransform(heat, [0, 1], [0.5, 1]);

  return (
    <li>
      <button type="button" onClick={onSelect} className="group block w-full text-left">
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
            style={{ scale: markScale, opacity: heat, background: rampVar(plane.ramp) }}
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

/**
 * One plane, read out down the ledger.
 *
 * The narrow reading has no stage to lay a column across, so this is the
 * ordinary shape: the name at display size at the head of its own entry, then
 * the terms under it. The three claims are a numbered ledger rather than a
 * bulleted list — they are the specification of a plane, and a list of ticks
 * reads as marketing where a ledger reads as terms.
 */
function PlaneReadout({
  plane,
  index,
  live,
}: {
  plane: Plane;
  index: number;
  live: boolean;
}) {
  return (
    <>
      <span className="flex items-center gap-3">
        <span className="font-mono text-[11px] tracking-[0.2em] text-faint">
          {String(index + 1).padStart(2, "0")}
          <span className="text-faint/50"> / {String(PLANES.length).padStart(2, "0")}</span>
        </span>
        <span
          aria-hidden
          className="h-px w-10 rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${rampVar(plane.ramp)})`,
          }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
          {live ? <ScrambleText text={plane.audience} speed={18} /> : plane.audience}
        </span>
      </span>

      <h3 className="mt-4 font-display text-[clamp(2.6rem,11vw,3.6rem)] font-bold leading-none tracking-[-0.05em]">
        <span className="brand-text">{plane.name}</span>
      </h3>

      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.28em] text-mute">
        {plane.plane}
        <span aria-hidden className="h-px w-5 bg-line-2" />
        <span className="tracking-[0.2em] text-faint">{plane.figure}</span>
      </p>

      <p className="mt-5 max-w-md font-display text-[clamp(1.1rem,1.5vw,1.4rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink">
        {plane.lead}
      </p>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-mute">{plane.detail}</p>

      <ul className="mt-6 border-t border-line">
        {plane.points.map((point, i) => (
          <li
            key={point}
            className="flex items-baseline gap-3 border-b border-line py-2.5 text-sm text-mute"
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
        className="group/link mt-6 inline-flex items-center gap-2.5 text-sm font-medium text-ink"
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

/**
 * The narrow reading of the same section.
 *
 * The head is read once at the top, then the instrument stays put and the
 * ledger scrolls past it, so the object and the words it belongs to are on
 * screen together without a pin — which a short viewport cannot afford.
 * Whichever entry is crossing the middle of the screen is the state the
 * instrument moves to, and it takes the same path between states that the
 * pinned reading scrubs through by hand.
 */
function PlaneLedger({
  active,
  onActive,
  onSelect,
  entriesRef,
  progressRef,
  reduced,
}: {
  active: number;
  onActive: (i: number) => void;
  onSelect: (i: number) => void;
  entriesRef: React.RefObject<(HTMLDivElement | null)[]>;
  progressRef: React.RefObject<number>;
  reduced: boolean;
}) {
  useEffect(() => {
    const entries = (entriesRef.current ?? []).filter(Boolean) as HTMLDivElement[];
    if (!entries.length) return;

    // A narrow band across the middle of the viewport: whatever is inside it is
    // what is being read. The band sits well below the sticky instrument, so
    // the instrument never triggers a change by covering the entry it is
    // turned to.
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

      <div className="sticky top-0 z-20 -mx-6 bg-canvas/95 px-6 pb-4 pt-[78px] backdrop-blur-sm">
        <div className="relative mx-auto h-[22rem] w-full">
          <PlaneInstrumentGL
            planes={RINGS}
            progressRef={progressRef}
            active={active}
            onSelect={onSelect}
            smooth
            className="h-full w-full"
          />
        </div>
      </div>

      <div className="mt-2">
        {PLANES.map((plane, i) => (
          <div
            key={plane.id}
            ref={(el) => {
              if (entriesRef.current) entriesRef.current[i] = el;
            }}
          >
            <Reveal delay={reduced ? 0 : i * 40}>
              <article
                className="relative border-t border-line py-7 pl-5 transition-colors duration-500"
                style={{
                  borderTopColor: i === active ? rampVar(plane.ramp) : undefined,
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
                <PlaneReadout plane={plane} index={i} live={i === active} />
              </article>
            </Reveal>
          </div>
        ))}
      </div>
    </Shell>
  );
}
