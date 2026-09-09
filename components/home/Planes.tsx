"use client";

import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import PlaneFigure from "./planeFigures";
import { scrollToY } from "@/lib/lenis";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import useStageIndex from "@/lib/useStageIndex";
import { useTheme } from "@/lib/useTheme";
import Reveal from "../motion/Reveal";
import ScrambleText from "../motion/ScrambleText";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

/**
 * The room, and only the room.
 *
 * WebGL, so never on the server — but it is now one shader over one quad with
 * no library behind it, which is small enough that it loads with the page
 * rather than needing a placeholder to stand in for it. The drawings in front
 * of it are SVG and render on the server like any other markup, so the section
 * has its figures from the first byte and only the wash arrives late.
 */
const PlaneField = dynamic(() => import("./PlaneField"), { ssr: false });

/**
 * The four security planes, in the order the client's own architecture reads
 * them: customers, then workforce, then AI.
 *
 * `ramp` picks the plane's stop on the brand gradient, so each owns a colour
 * without introducing one. It is an index rather than a colour so that the one
 * definition in globals.css is what the panel, the callouts and the rail all
 * resolve against.
 */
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
 * Where the opening beat has finished leaving, on the section's own 0-1.
 *
 * The head is not given a dwell of its own — adding one would push the whole
 * sequence later and leave the object holding its compact state with nothing
 * being said about it. It overlaps the first plane instead: the claim is up
 * while the instrument resolves out of its nested state, and it clears just
 * before Veri5's caption arrives underneath it. Read by StageOpening, which
 * fades it, and by StageChapter, which holds the first caption back until it
 * has gone.
 */
const OPENING_OUT = 0.085;

/**
 * The four planes, as four panels over one core.
 *
 * The section has to say that these are not four products but four faces of
 * one architecture, and a grid of four cards says the opposite. So there is
 * one object on stage for the whole section, and scroll does not *select*
 * between states of it — scroll *is* the reordering. Four panels, each etched
 * with its own plane's figure and each wired down to the same core, move
 * continuously: the one being read comes square to the front and lights, its
 * neighbours turn and fall back, and stopping between two leaves you between
 * them. Nothing cuts, nothing is rebuilt, and scrolling back runs it exactly
 * backwards. See PlaneStackGL.
 *
 * The object it replaces was four wireframe hoops transforming through five
 * arrangements, and the reason it is gone is that it had no silhouette. Tens
 * of thousands of additively blended line segments read as one shape only if
 * you already knew what you were looking at; on a white page they dissolved
 * into a tangle of overlapping ellipses, and no amount of retuning fixes a
 * form whose extent you cannot see. A panel has an edge. You can count four of
 * them, tell which is in front, and read the drawing on the live one, at a
 * glance and in either theme.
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
 * itself flips in its shaders — see `paper` in PlaneStackGL.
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
 * `onStage` is the pinned reading. It is no longer a band across the top of
 * the stage that stays for the whole pin — that band was the single biggest
 * thing wrong with this section. It held a two-line display headline and a
 * paragraph over the object for four full chapters, having said everything it
 * had to say in the first two seconds, and it took roughly a third of the
 * viewport to keep doing it. So it is now the stage's *opening beat*: it plays
 * on the upper-left, and it leaves. See STAGE_OPENING and the wrapper in
 * PinnedStage that fades it out.
 *
 * Leaving is what makes the rest of the composition possible. The head and the
 * caption occupy the same column, one after the other, so the left of the
 * frame carries one block at a time instead of two — and the object gets the
 * rest of the screen for the whole section rather than the strip that was
 * left over.
 */
function SectionHead({ onStage = false }: { onStage?: boolean }) {
  return (
    <div
      className={
        onStage
          ? "grid max-w-[46rem] grid-cols-1 gap-5"
          : "pb-9 pt-24"
      }
    >
      <div>
        <Reveal mode="fade">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
        </Reveal>
        <h2
          className="mt-4 font-display font-bold leading-[1.04] tracking-[-0.04em]"
          style={{
            // It has the frame to itself now rather than sharing it with a
            // plane's full terms, so it is allowed to be a display headline
            // again — but still sized off height as well as width, because it
            // is the one thing on screen that a short laptop would clip.
            fontSize: onStage
              ? "clamp(1.75rem, min(3.4vw, 6svh), 3.25rem)"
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

      <div className={onStage ? undefined : "mt-6"}>
        <Reveal delay={200}>
          <p className="max-w-md text-sm leading-relaxed text-mute">{HEAD.description}</p>
        </Reveal>
      </div>
    </div>
  );
}

/**
 * The pinned stage: the object in the centre of the frame, one caption in the
 * lower left, three callouts on the object itself, a rail along the foot.
 *
 * This is a rebuild, and the thing it fixes is simultaneity. The stage used to
 * run four live zones at once — a head band that never left, a reading column
 * nine elements deep, the instrument, and the rail — and the reading column
 * alone carried an index, an audience, a name, a plane, a figure, a lead, a
 * detail, a three-row bordered ledger and a link. Three of those were three
 * passes at the same idea, and the object they were all describing had been
 * pushed into the right-hand third and scrimmed out across nearly half its
 * width to make room for them. The section's whole argument is that these four
 * things are one object, and the object was the part you could not see.
 *
 * So the composition inverts. The object is centred and takes the whole frame
 * — `bias` is 0 and there is no edge fade, because there is no longer a column
 * for it to dissolve into. The words arrive around it in three registers, and
 * no two of them are ever competing for the same pixels:
 *
 *   the opening   the head, upper-left, for the first beat only — then it
 *                 lifts away and hands the column to the captions
 *   the caption   lower-left: which plane this is, what it is, one sentence,
 *                 one link. Five lines where there were nine elements.
 *   the callouts  the plane's three terms, annotated onto the rim itself in
 *                 the right gutter with leaders drawn to the geometry — see
 *                 `terms` in PlaneStackGL
 *
 * Left for the reading, right for the annotation, centre for the object. The
 * only thing held for the whole pin is the rail, which is the one element that
 * has to be: it is the section's table of contents and its scrub bar.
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
  const stageRef = useRef<HTMLDivElement>(null);
  // The figures draw themselves on when their plane becomes live, and the
  // first plane is live from mount — which happens far above the fold. Without
  // this gate the opening drawing would play to an empty room and be finished
  // by the time anyone arrived.
  const arrived = useInView(stageRef, { amount: 0.4 });

  return (
    <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
      {/* the room: one shader, behind everything, tinted by the live plane */}
      <PlaneField
        accent={PLANES[active].ramp}
        progressRef={progressRef}
        className="absolute inset-0 h-full w-full"
      />

      {/* the opening beat, and its own ground, which leaves when it does */}
      <StageOpening progress={progress} />

      <Shell className="relative flex h-full flex-col">
        {/* One cell, four chapters taking turns in it. Each is the whole
            reading — words on the left, the drawing and its terms on the
            right — so a handover is one thing crossing over another rather
            than three things loosely agreeing to change at the same time. */}
        <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1 pt-[clamp(4.5rem,11svh,7rem)]">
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

        {/* ---------- the rail ----------
            Four graduated segments across the foot of the stage, filling as
            their plane is read. All four names are always visible — the section
            used to show only the one you had scrolled to, which meant the
            product set was never on screen at once, on the page whose job is to
            say what Fidar is made of. */}
        <div className="shrink-0 pb-[clamp(1.6rem,4svh,2.5rem)]">
          <PlaneRail progress={progress} onSelect={onSelect} />
        </div>
      </Shell>
    </div>
  );
}

/**
 * The stage's first beat: the section's claim, and then its exit.
 *
 * Upper-left rather than centred, because the object is centred and a
 * statement laid across the middle of the thing it is a statement about is one
 * you have to look past to read. Up here the claim and the evidence share the
 * frame from the very first pixel of the pin — which is the one thing the old
 * permanent band never managed, despite being on screen four times longer.
 *
 * It goes *backwards* on the way out: lifting, blurring and receding behind
 * the object rather than sliding across the front of it. That is deliberately
 * the same exit the homepage hero's copy makes, because this section is the
 * hero's next sentence and the two should get out of the way the same way.
 *
 * `visibility` follows the opacity, because a headline at zero opacity is
 * still a headline to find-in-page and to a screen reader, and it would be
 * sitting on top of every caption that comes after it.
 */
function StageOpening({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.015, OPENING_OUT], [1, 0]);
  const y = useTransform(progress, [0.015, OPENING_OUT], [0, -56]);
  const blurPx = useTransform(progress, [0.015, OPENING_OUT], [0, 8]);
  const filter = useMotionTemplate`blur(${blurPx}px)`;
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));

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
        <motion.div style={{ y, filter }} className="pt-[clamp(5.5rem,13svh,8.5rem)]">
          <SectionHead onStage />
        </motion.div>
      </Shell>
    </motion.div>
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
  const HALF = 0.025;

  /**
   * How much of the tail the run-out gets to itself.
   *
   * The last stretch is where the section stops making its four arguments and
   * simply holds, and something has to be off the screen for that to land. The
   * caption is the only thing that has already said everything it had to say
   * by then.
   */
  const CLOSE_IN = 0.05;

  /**
   * The two ramps this chapter has, at track position `p`.
   *
   * `arrive` is 0 before it starts coming in and 1 once it is fully here;
   * `stay` is 1 while it is still here and 0 once it has fully left.
   *
   * The windows are deliberately adjacent rather than shared: a chapter leaves
   * over the half *before* the boundary and the next arrives over the half
   * after it, so the outgoing one reaches zero exactly where the incoming one
   * leaves it. The stage therefore clears and refills — it passes through empty
   * at the midpoint rather than dissolving one chapter into the other, which is
   * the point. Two sets of copy at half opacity on top of each other is not a
   * transition, it is a smear, and no arrangement of these two ramps can ever
   * put more than one chapter on the stage at once.
   */
  const ramps = (p: number) => ({
    // The first chapter waits for the opening beat to leave its column, over a
    // slightly longer window because this one is an entrance, not a handover.
    arrive: first
      ? clamp01((p - OPENING_OUT) / 0.05)
      : clamp01((p - (from - HALF)) / HALF),
    stay: last ? clamp01((1 - CLOSE_IN - p) / 0.04) : clamp01((to - HALF - p) / HALF),
  });

  // Computed here rather than handed over as an input/output range, and that
  // is the whole point. Motion turns a range driven by `useScroll` into a
  // native scroll-linked animation — keyframes with offsets, handed to the
  // browser — and that is what threw "offsets must be monotonically
  // non-decreasing", and what then silently failed to apply on the first
  // chapter however the offsets were arranged. A function cannot be converted
  // into keyframes, so it is evaluated on every frame in JavaScript instead.
  const opacity = useTransform(progress, (p) => {
    const { arrive, stay } = ramps(p);
    return Math.min(arrive, stay);
  });

  const y = useTransform(progress, (p) => {
    const { arrive, stay } = ramps(p);
    return (1 - arrive) * 22 - (1 - stay) * 18;
  });

  // Belt and braces: a chapter at zero opacity is out of the layout's way, but
  // it is still a page of text sitting on top of the one being read as far as
  // find-in-page and a screen reader are concerned.
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));

  return (
    <motion.article
      style={{ opacity, y, visibility }}
      aria-hidden={!live}
      className="col-start-1 row-start-1 grid min-h-0 grid-cols-12 items-center gap-x-10 gap-y-8 self-center will-change-[opacity,transform]"
    >
      {/* ---------- the words ---------- */}
      <div className="col-span-12 lg:col-span-5">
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

        {/* Sized off the shorter of width and height. The name shares one
            screen with a drawing and a rail, and a name set off width alone is
            what swallows a laptop whole. */}
        <h3
          className="mt-[clamp(0.5rem,1.2svh,0.9rem)] font-display font-bold leading-[0.88] tracking-[-0.05em]"
          style={{ fontSize: "clamp(2.25rem, min(4.4vw, 8svh), 4.25rem)" }}
        >
          <span className="brand-text">{plane.name}</span>
        </h3>

        {/* The plane, and the one line that ties the words to the drawing: the
            figure beside this is the plane's argument, and saying which is
            what stops the drawing reading as decoration. */}
        <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.3em] text-ink">
          {plane.plane}
          <span aria-hidden className="h-px w-5 bg-line-2" />
          <span className="tracking-[0.2em] text-faint">{plane.figure}</span>
        </p>

        <p className="mt-[clamp(0.75rem,1.8svh,1.15rem)] max-w-[38ch] font-display text-[clamp(1.0625rem,1.35vw,1.3125rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink">
          {plane.lead}
        </p>

        <Link
          href={plane.href}
          tabIndex={live ? undefined : -1}
          className="group/link pointer-events-auto mt-[clamp(0.85rem,2svh,1.35rem)] inline-flex items-center gap-2.5 text-sm font-medium text-ink"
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

      {/* ---------- the drawing, and what it is made of ---------- */}
      <div className="col-span-12 lg:col-span-6 lg:col-start-7">
        {/* A square, sized off the viewport's height as well as its width,
            because this is the one element that would otherwise push the rail
            off the bottom of a short laptop. */}
        <div className="mx-auto w-[min(100%,clamp(15rem,42svh,25rem))]">
          <PlaneFigure
            id={plane.id}
            color={rampVar(plane.ramp)}
            live={live}
            className="h-auto w-full overflow-visible"
          />
        </div>

        {/* The terms, as a legend to the drawing rather than a list beside it.
            They were a bordered ledger stacked under the copy — three rows and
            four rules, and the tallest thing in the column. Set three-up under
            the figure they cost one line of height and read as its key. */}
        <ul className="mt-[clamp(0.75rem,2svh,1.5rem)] grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line pt-[clamp(0.6rem,1.6svh,1rem)] sm:grid-cols-3">
          {plane.points.map((point, i) => (
            <li key={point} className="flex items-baseline gap-2.5">
              <span
                aria-hidden
                className="font-mono text-[9px] tracking-[0.18em]"
                style={{ color: rampVar(plane.ramp) }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[12.5px] leading-snug text-mute">{point}</span>
            </li>
          ))}
        </ul>
      </div>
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
  entriesRef,
  progressRef,
  reduced,
}: {
  active: number;
  onActive: (i: number) => void;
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

      {/* The drawing stays put and the ledger scrolls past it, so the figure
          and the words it belongs to are on screen together without a pin —
          which a short viewport cannot afford. All four are stacked in the one
          cell and `live` decides which is drawn, exactly as on the pin. */}
      <div className="sticky top-0 z-20 -mx-6 bg-canvas/92 px-6 pb-5 pt-[86px] backdrop-blur-sm">
        <div className="relative mx-auto aspect-square w-[min(100%,15rem)]">
          <PlaneField
            accent={PLANES[active].ramp}
            progressRef={progressRef}
            className="absolute inset-0 h-full w-full"
          />
          {PLANES.map((plane, i) => (
            <PlaneFigure
              key={plane.id}
              id={plane.id}
              color={rampVar(plane.ramp)}
              live={i === active}
              className="absolute inset-0 h-full w-full overflow-visible"
            />
          ))}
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
