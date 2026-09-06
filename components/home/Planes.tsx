"use client";

import {
  AnimatePresence,
  motion,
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
const PlaneOrbitGL = dynamic(() => import("./PlaneOrbitGL"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        aria-hidden
        className="aspect-square w-1/3 rounded-full opacity-20 blur-[80px]"
        style={{ background: "var(--brand-gradient)" }}
      />
    </div>
  ),
});

const EASE = [0.16, 1, 0.3, 1] as const;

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

/** how much scroll each plane gets to itself */
const DWELL_SVH = 95;

/**
 * The four planes, as four rings of one instrument.
 *
 * The section has to say that these are not four products but four faces of one
 * architecture, and a grid of four cards says the opposite. So there is one
 * object: a core with four rings turning around it, each ring built to its own
 * geometry (see orbitGeometry.ts). Choosing a plane swings its ring round to
 * face the visitor while the other three fall back to edge-on hoops — so the
 * plane being read is always seen *inside* the architecture it belongs to,
 * never lifted out of it.
 *
 * The division of labour matters. The instrument carries the *structure* — the
 * shape of the ring is the shape of the claim — and the column carries the
 * *argument*. The rail along the bottom carries the *place*: four graduated
 * segments, filling as their plane is read, so the sequence has a length you
 * can see rather than a scroll you have to guess at.
 *
 * Scroll drives the sequence, so it reads on its own for anyone who never
 * touches it. Selection has three ways in — the scroll, the rail, the
 * instrument itself — and exactly one state: under the pin a click scrolls the
 * track, rather than setting a value the scroll would immediately overwrite.
 *
 * Desktop pins. Below `lg` the pin is dropped — see `usePinnedMotion` — and the
 * instrument stays in view above a ledger of the four planes, turning to
 * whichever one is being read.
 */
export default function Planes() {
  const trackRef = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();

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
  const current = PLANES[active];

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
    <div className="on-stage relative" data-dark-stage>
      {/* ---------- the room ----------
          One viewport-sized layer, stuck to the top, behind the whole chapter.
          Sticky rather than stretched: a gradient scaled over 400svh of track
          is a smear, whereas one that stays the size of the screen is a room
          you are moving through. The concentric rings are the instrument's own
          graticule continued past its edge, so the object has somewhere to be
          rather than floating on black. The negative margin below pulls the
          content back over it, so the layer costs no layout height. */}
      <div aria-hidden className="pointer-events-none sticky top-0 z-0 h-svh w-full">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(44rem 34rem at 72% 46%, color-mix(in srgb, var(--brand-2) 17%, transparent), transparent 70%), radial-gradient(38rem 30rem at 4% 88%, color-mix(in srgb, var(--brand-5) 13%, transparent), transparent 68%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "repeating-radial-gradient(circle at 72% 46%, rgba(255,255,255,0.5) 0 1px, transparent 1px 84px)",
            maskImage: "radial-gradient(62% 62% at 72% 46%, black, transparent 76%)",
            WebkitMaskImage: "radial-gradient(62% 62% at 72% 46%, black, transparent 76%)",
          }}
        />
      </div>

      <div className="relative z-10 -mt-[100svh]">
        {/* ---------- the head ----------
            Statement left, terms right. The ledger on the right names all four
            planes before the instrument is ever seen, so the object arrives
            with its parts already introduced rather than needing a caption. */}
        <section className="pb-8 pt-24 lg:pb-14 lg:pt-32">
          <Shell>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
              <div className="lg:col-span-7">
                <Reveal mode="fade">
                  <Eyebrow>How Fidar fits</Eyebrow>
                </Reveal>
                <h2 className="mt-5 font-display font-bold leading-[1.02] tracking-[-0.04em] text-(length:--text-display)">
                  <span className="block">
                    <SplitText text="One trust architecture." />
                  </span>
                  <span className="block">
                    <SplitText
                      text="Different trust problems."
                      delay={0.15}
                      wordClassName="brand-text"
                    />
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-5">
                <Reveal delay={200}>
                  <p className="max-w-md text-sm leading-relaxed text-mute lg:text-base">
                    Customers, employees and AI agents require different controls. Fidar
                    gives each a purpose-built security plane without fragmenting the
                    trust model underneath.
                  </p>
                </Reveal>
                <Reveal delay={300}>
                  <ul className="mt-7 border-t border-line">
                    {PLANES.map((plane, i) => (
                      <li
                        key={plane.id}
                        className="flex items-center gap-3 border-b border-line py-2"
                      >
                        <span className="font-mono text-[10px] tracking-[0.18em] text-faint">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          aria-hidden
                          className="h-[5px] w-[5px] rounded-full"
                          style={{ background: rampVar(plane.ramp) }}
                        />
                        <span className="font-display text-sm font-medium text-ink">
                          {plane.name}
                        </span>
                        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                          {plane.plane}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </div>
          </Shell>
        </section>

        {/* ---------- the stage ---------- */}
        <section
          ref={trackRef}
          className="relative"
          style={pinned ? { height: `${PLANES.length * DWELL_SVH + 20}svh` } : undefined}
        >
          {pinned ? (
            <div className="sticky top-0 h-svh overflow-hidden">
              {/* The instrument runs the full width of the stage rather than
                  sitting in a column: it is the thing the section is played on,
                  and an object this size needs somewhere to be. It is faded out
                  to the left under the readout — see the `fade` prop — so the
                  words never have to compete with the structure behind them. */}
              <div className="absolute inset-0">
                <PlaneOrbitGL
                  planes={RINGS}
                  active={active}
                  onSelect={select}
                  bias={3.2}
                  fade
                  className="h-full w-full"
                />
              </div>

              <Shell className="pointer-events-none relative flex h-full flex-col justify-center pb-28 pt-[72px]">
                <div className="pointer-events-auto w-full max-w-[27rem]">
                  <div className="relative min-h-[26rem]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={current.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.36, ease: EASE }}
                      >
                        <PlaneReadout plane={current} index={active} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </Shell>

              {/* ---------- the rail ----------
                  Four graduated segments across the foot of the stage, filling
                  as their plane is read. All four names are always visible —
                  the section used to show only the one you had scrolled to,
                  which meant the product set was never on screen at once, on
                  the page whose job is to say what Fidar is made of. */}
              <Shell className="pointer-events-none absolute inset-x-0 bottom-0 pb-7">
                <PlaneRail
                  active={active}
                  progress={scrollYProgress}
                  onSelect={select}
                />
              </Shell>
            </div>
          ) : (
            <PlaneLedger
              active={active}
              onActive={setInView}
              onSelect={select}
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
              <ArrowLink href="/platform">See how the proof layer works</ArrowLink>
            </Reveal>
          </Shell>
        </section>
      </div>
    </div>
  );
}

/**
 * The rail along the foot of the stage.
 *
 * Each segment fills with progress *within its own plane*, so the rail answers
 * both "which one is this" and "how much of this is left" — the question a
 * pinned section is always being asked. The caret above it runs the whole
 * length, because the four planes are one pass, not four separate ones.
 */
function PlaneRail({
  active,
  progress,
  onSelect,
}: {
  active: number;
  progress: MotionValue<number>;
  onSelect: (i: number) => void;
}) {
  const caret = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <div className="relative">
      <motion.span
        aria-hidden
        style={{ left: caret }}
        className="absolute -top-2 hidden h-1.5 w-1.5 -translate-x-1/2 rotate-45 lg:block"
      >
        <span className="block h-full w-full rotate-0 bg-ink" />
      </motion.span>

      <ul className="pointer-events-auto grid grid-cols-4 gap-4">
        {PLANES.map((plane, i) => (
          <RailSegment
            key={plane.id}
            plane={plane}
            index={i}
            count={PLANES.length}
            active={i === active}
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
  active,
  progress,
  onSelect,
}: {
  plane: Plane;
  index: number;
  count: number;
  active: boolean;
  progress: MotionValue<number>;
  onSelect: () => void;
}) {
  const local = useTransform(progress, (p) => Math.min(1, Math.max(0, p * count - index)));

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? "step" : undefined}
        className="group block w-full text-left"
      >
        <span className="block h-px w-full bg-line">
          <motion.span
            className="block h-px origin-left"
            style={{ scaleX: local, background: rampVar(plane.ramp) }}
          />
        </span>

        <span className="mt-3 flex items-baseline gap-2">
          <span
            className={`font-mono text-[10px] tracking-[0.18em] transition-colors duration-300 ${
              active ? "text-mute" : "text-faint/70"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span
            className={`font-display text-sm font-medium transition-colors duration-300 ${
              active ? "text-ink" : "text-faint group-hover:text-mute"
            }`}
          >
            {plane.name}
          </span>
        </span>

        <span
          className={`mt-0.5 block font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 ${
            active ? "text-mute" : "text-faint/60 group-hover:text-faint"
          }`}
        >
          {plane.plane}
        </span>
      </button>
    </li>
  );
}

/**
 * One plane, read out beside the instrument.
 *
 * The name is here at display size and the ring carries the shape, which is the
 * split the section runs on: the object says what the structure *is*, the
 * column says what it does. The three claims are a numbered ledger rather than
 * a bulleted list — they are the specification of a plane, and a list of ticks
 * reads as marketing where a ledger reads as terms.
 */
function PlaneReadout({ plane, index }: { plane: Plane; index: number }) {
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
          <ScrambleText text={plane.audience} speed={18} />
        </span>
      </span>

      <h3 className="mt-4 flex items-baseline gap-4 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.045em]">
        <span className="brand-text">{plane.name}</span>
        <span className="font-mono text-[10px] font-normal uppercase tracking-[0.22em] text-mute">
          {plane.plane}
        </span>
      </h3>

      {/* the one line that ties the column to the object: the shape turning on
          stage is this plane's argument, and saying so is what stops the
          instrument reading as decoration beside the words */}
      <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
        On the instrument · {plane.figure}
      </p>

      <p className="mt-5 max-w-md font-display text-[clamp(1.1rem,1.5vw,1.4rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink">
        {plane.lead}
      </p>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-mute">{plane.detail}</p>

      <ul className="mt-6 border-t border-line">
        {plane.points.map((point, i) => (
          <motion.li
            key={point}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 + i * 0.07, duration: 0.5, ease: EASE }}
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
          </motion.li>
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
 * The instrument stays put at the top and the ledger scrolls past it, so the
 * object and the words it belongs to are on screen together without a pin —
 * which a short viewport cannot afford. Whichever entry is crossing the middle
 * of the screen is the ring the instrument turns to, and turning the instrument
 * scrolls to that entry.
 */
function PlaneLedger({
  active,
  onActive,
  onSelect,
  entriesRef,
  reduced,
}: {
  active: number;
  onActive: (i: number) => void;
  onSelect: (i: number) => void;
  entriesRef: React.RefObject<(HTMLDivElement | null)[]>;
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
    <Shell className="py-4">
      <div className="sticky top-0 z-20 -mx-6 bg-stage/95 px-6 pb-4 pt-[78px] backdrop-blur-sm">
        <div className="relative mx-auto h-[24rem] w-full">
          <PlaneOrbitGL
            planes={RINGS}
            active={active}
            onSelect={onSelect}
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
                <PlaneReadout plane={plane} index={i} />
              </article>
            </Reveal>
          </div>
        ))}
      </div>
    </Shell>
  );
}
