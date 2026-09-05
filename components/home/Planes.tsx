"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
 * pay for it before they scroll to it.
 */
const PlaneCoreGL = dynamic(() => import("./PlaneCoreGL"), {
  ssr: false,
  loading: () => (
    <div className="relative aspect-square w-full">
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-2/3 w-2/3 -translate-x-1/2 -translate-y-1/2 opacity-40 blur-[70px]"
        style={{ background: "var(--brand-gradient)", borderRadius: "45%" }}
      />
    </div>
  ),
});

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The four security planes, in the order the client's own architecture reads
 * them: customers, then workforce, then AI.
 *
 * `node` is the label this plane wears on the core — the *thing being trusted*
 * rather than the product doing the trusting, which is the distinction the
 * section exists to draw. `ramp` picks its stop on the brand gradient, so each
 * plane owns a colour without introducing one.
 */
const PLANES = [
  {
    id: "veri5",
    audience: "Your customers",
    node: "Customer",
    ramp: 0,
    name: "Veri5",
    plane: "Authentication",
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
    node: "Workforce",
    ramp: 1,
    name: "Identi5",
    plane: "Identity",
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
    node: "Application",
    ramp: 3,
    name: "Gatei5",
    plane: "Access",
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
    node: "AI agent",
    ramp: 4,
    name: "Agenti5",
    plane: "Autonomy",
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

const NODES = PLANES.map((p) => ({ label: p.node, ramp: p.ramp }));

/** how much scroll each plane gets to itself */
const DWELL_SVH = 95;

/**
 * The four planes, read one at a time.
 *
 * The section makes an argument a grid of four cards cannot: that these are
 * four faces of *one* object. So the core holds still while the copy beside it
 * is replaced, and the world turns to bring each plane's node to the front as
 * its turn comes. Nothing about the centre changes — only your angle on it.
 *
 * The whole chapter sits on the dark stage, head and foot included. It runs
 * straight out of the hero's full-bleed video onto the same surface, so the
 * page reads as one continuous dark passage rather than alternating bands. See
 * `.on-stage` in globals.css: it remaps the palette tokens, so everything in
 * here is written against `text-mute` and `border-line` exactly as it would be
 * on paper.
 *
 * Desktop pins. Below `lg` the pin is dropped — see `usePinnedMotion` — and the
 * same four become a stack of revealed cards with one core above them, cycling
 * on its own. The argument survives; the mechanism that will not fit a phone
 * does not.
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

  // On a phone there is no scroll track driving the core, so it walks itself.
  const [cycled, setCycled] = useState(0);
  useEffect(() => {
    if (pinned || reduced) return;
    const id = window.setInterval(() => setCycled((i) => (i + 1) % PLANES.length), 3600);
    return () => window.clearInterval(id);
  }, [pinned, reduced]);

  const active = pinned ? scrolled : cycled;
  const current = PLANES[active];

  /** jump the pin to a given plane — the rail doubles as a control */
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    scrollToY(el.offsetTop + ((i + 0.5) / PLANES.length) * scrollable);
  };

  return (
    <div className="on-stage relative" data-dark-stage>
      {/* ---------- the room ----------
          One viewport-sized layer, stuck to the top, behind the entire chapter.
          It used to live inside the pinned stage, which meant its glow began
          abruptly at that section's top edge and drew a visible seam across the
          page — the head above it was flat stage colour, the stage below it was
          washed purple. Sticky rather than stretched: a radial gradient scaled
          over 400svh of track is a smear, whereas one that stays the size of
          the screen is a room you are moving through.

          The negative margin below pulls the content back over it, so the layer
          costs no layout height. */}
      <div aria-hidden className="pointer-events-none sticky top-0 z-0 h-svh w-full">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(46rem 34rem at 76% 8%, color-mix(in srgb, var(--brand-2) 20%, transparent), transparent 68%), radial-gradient(40rem 30rem at 2% 92%, color-mix(in srgb, var(--brand-5) 15%, transparent), transparent 66%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(70% 60% at 70% 45%, black, transparent 78%)",
            WebkitMaskImage: "radial-gradient(70% 60% at 70% 45%, black, transparent 78%)",
          }}
        />
      </div>

      <div className="relative z-10 -mt-[100svh]">
      {/* ---------- the head ---------- */}
      <section className="pb-6 pt-24 lg:pb-10 lg:pt-32">
        <Shell>
          <Reveal mode="fade">
            <Eyebrow>How Fidar fits</Eyebrow>
          </Reveal>
          <h2 className="mt-5 max-w-3xl font-display font-bold leading-[1.02] tracking-[-0.04em] text-(length:--text-display)">
            <span className="block">
              <SplitText text="One trust architecture." />
            </span>
            <span className="block">
              <SplitText text="Different trust problems." delay={0.15} wordClassName="brand-text" />
            </span>
          </h2>
          <Reveal delay={250}>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-mute lg:text-base">
              Customers, employees and AI agents require different controls. Fidar gives
              each a purpose-built security plane without fragmenting the trust model
              underneath.
            </p>
          </Reveal>
        </Shell>
      </section>

      {/* ---------- the stage ---------- */}
      <section
        ref={trackRef}
        className="relative"
        style={pinned ? { height: `${PLANES.length * DWELL_SVH + 20}svh` } : undefined}
      >
        <div
          className={
            pinned ? "sticky top-0 h-svh overflow-hidden" : "relative overflow-hidden py-10"
          }
        >
          <div
            className={pinned ? "relative flex h-full flex-col justify-center pt-[72px]" : "relative"}
          >
            <Shell className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
              {/* ---------- copy ---------- */}
              {pinned ? (
                <div className="relative min-h-[26rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      <PlaneCopy plane={current} index={active} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              ) : (
                <div className="order-2 space-y-4">
                  {PLANES.map((plane, i) => (
                    <Reveal key={plane.id} delay={i * 60}>
                      <div className="rounded-2xl border border-line bg-panel p-6">
                        <PlaneCopy plane={plane} index={i} compact />
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}

              {/* ---------- the core ---------- */}
              <div className={pinned ? "" : "order-1 mb-8"}>
                <PlaneCoreGL
                  active={active}
                  planes={NODES}
                  className="mx-auto aspect-square w-full max-w-[40rem]"
                />
              </div>
            </Shell>

            {/* ---------- the rail ----------
                Where you are in the sequence, and a control: each segment
                scrolls the pin to its own plane, so the section can be
                navigated rather than only sat through. */}
            {pinned && (
              <Shell className="absolute inset-x-0 bottom-8">
                <ul className="flex gap-3">
                  {PLANES.map((plane, i) => (
                    <li key={plane.id} className="flex-1">
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        className="group w-full text-left"
                        aria-current={i === active ? "step" : undefined}
                      >
                        <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-panel-2">
                          <motion.span
                            className="absolute inset-0 origin-left rounded-full"
                            style={{ background: "var(--brand-gradient)" }}
                            initial={false}
                            animate={{ scaleX: i <= active ? 1 : 0 }}
                            transition={{ duration: 0.55, ease: EASE }}
                          />
                        </span>
                        <span
                          className={`mt-2.5 block font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                            i === active ? "text-ink" : "text-faint group-hover:text-mute"
                          }`}
                        >
                          0{i + 1} — {plane.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Shell>
            )}
          </div>
        </div>
      </section>

      {/* ---------- the foot ---------- */}
      <section className="border-t border-line py-16 lg:py-20">
        <Shell className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <Reveal mode="fade">
            <p className="max-w-xl text-base text-mute lg:text-lg">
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
 * One plane's copy. Shared by the pinned stage and the phone stack so the two
 * cannot drift — only the density differs.
 */
function PlaneCopy({
  plane,
  index,
  compact = false,
}: {
  plane: (typeof PLANES)[number];
  index: number;
  compact?: boolean;
}) {
  return (
    <>
      <span className="flex items-center gap-3">
        <span className="font-mono text-[11px] tracking-[0.2em] text-faint">0{index + 1}</span>
        <span
          aria-hidden
          className="h-px w-8 rounded-full"
          style={{ background: "var(--brand-gradient)" }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
          <ScrambleText text={`${plane.audience} · ${plane.plane}`} speed={18} />
        </span>
      </span>

      <h3
        className={`mt-4 font-display font-bold tracking-[-0.04em] ${
          compact ? "text-3xl" : "text-[clamp(2.5rem,4.4vw,4rem)]"
        }`}
      >
        <span className="brand-text">{plane.name}</span>
      </h3>

      <p
        className={`mt-3 text-ink/80 ${
          compact ? "text-sm leading-relaxed" : "max-w-lg text-base leading-relaxed lg:text-lg"
        }`}
      >
        {plane.lead}
      </p>

      {!compact && (
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-faint">{plane.detail}</p>
      )}

      {!compact && (
        <ul className="mt-6 space-y-2.5">
          {plane.points.map((point, i) => (
            <motion.li
              key={point}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: EASE }}
              className="flex items-center gap-3 text-sm text-mute"
            >
              <span
                aria-hidden
                className="h-[3px] w-3.5 shrink-0 rounded-full"
                style={{ background: "var(--brand-gradient)" }}
              />
              {point}
            </motion.li>
          ))}
        </ul>
      )}

      <Link
        href={plane.href}
        className="group/link mt-7 inline-flex items-center gap-2 text-sm font-medium text-ink"
      >
        Explore {plane.name}
        <span
          aria-hidden
          className="transition-transform duration-300 group-hover/link:translate-x-1"
        >
          →
        </span>
      </Link>
    </>
  );
}
