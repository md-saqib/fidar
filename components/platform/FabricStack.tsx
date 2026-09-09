"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useState } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import DepthCard from "../motion/DepthCard";
import Pinned from "../motion/Pinned";
import Reveal from "../motion/Reveal";
import { Eyebrow, Shell } from "../ui";

/** The six links of the architecture, in the platform page's own wording. */
const ARCHITECTURE = {
  eyebrow: "The Architecture",
  headline: "From identity to action, in six links.",
  body: "Every interaction on Fidar — human or agent — passes through the same chain, so nothing acts without being identified, verified and, ultimately, provable.",
  steps: [
    { num: "01", title: "Identity", sub: "Human, machine or agent", body: "Every actor starts with a cryptographic identity — not a username." },
    { num: "02", title: "Trust", sub: "Device & credential trust", body: "Attestation confirms the identity is genuine, not just claimed." },
    { num: "03", title: "Auth", sub: "Passwordless / agent auth", body: "Phishing-resistant for people, cryptographic for agents." },
    { num: "04", title: "Policy", sub: "Least privilege, context", body: "Access and action are scoped to exactly what's needed, now." },
    { num: "05", title: "Action", sub: "Login, transaction, tool call", body: "The actual event — signed at the moment it happens." },
    { num: "06", title: "Audit", sub: "Immutable evidence", body: "A record that's attributable, forensic and compliance-ready." },
  ],
} as const;

const EASE = [0.16, 1, 0.3, 1] as const;
const STEPS = ARCHITECTURE.steps;
const STEP = 1 / STEPS.length;

/** The accent walks human → agent across the six links. */
function accentAt(i: number) {
  const t = i / (STEPS.length - 1);
  return `color-mix(in srgb, var(--agent) ${Math.round(t * 100)}%, var(--human))`;
}

/**
 * One layer of the fabric.
 *
 * The plate is a flat square living in the stage's rotated 3D space. It drops
 * along the stage's own Z axis — which, once the stage is tipped back, reads
 * as falling from above onto the stack — and lands at its resting depth. Each
 * plate therefore has to animate `z`, not `y`: `y` would slide it *across* the
 * tilted plane instead of down onto it.
 */
function Plate({
  progress,
  i,
  activeIndex,
}: {
  progress: MotionValue<number>;
  i: number;
  activeIndex: number;
}) {
  const rest = i * 46;
  const start = i * STEP;

  // the plate is on its way down through the slice before its own
  const enter = useTransform(progress, [start - STEP * 0.85, start], [0, 1], {
    clamp: true,
  });
  const z = useTransform(enter, [0, 1], [rest + 420, rest]);
  const opacity = useTransform(enter, [0, 1], [0, 1]);
  const scale = useTransform(enter, [0, 1], [1.25, 1]);

  const landed = i <= activeIndex;
  const accent = accentAt(i);

  return (
    <motion.div
      style={{ z, opacity, scale, transformStyle: "preserve-3d" }}
      className="absolute inset-[16%]"
    >
      <div
        className="absolute inset-0 rounded-[14px] border transition-colors duration-500"
        style={{
          borderColor: landed
            ? `color-mix(in srgb, ${accent} 70%, transparent)`
            : "var(--line)",
          background: landed
            ? `linear-gradient(135deg, color-mix(in srgb, ${accent} 14%, transparent), transparent 65%)`
            : "transparent",
          boxShadow:
            i === activeIndex
              ? `0 0 40px -6px color-mix(in srgb, ${accent} 55%, transparent)`
              : "none",
        }}
      />
      {/* the corner ticks — they make the plate read as a drawn plane rather
          than a translucent rectangle */}
      {[
        "left-0 top-0 border-l-2 border-t-2",
        "right-0 top-0 border-r-2 border-t-2",
        "left-0 bottom-0 border-l-2 border-b-2",
        "right-0 bottom-0 border-r-2 border-b-2",
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden
          className={`absolute h-3 w-3 rounded-[3px] transition-opacity duration-500 ${pos}`}
          style={{ borderColor: accent, opacity: landed ? 0.9 : 0.15 }}
        />
      ))}
    </motion.div>
  );
}

/**
 * The stage: six plates settling into one stack.
 *
 * The homepage already walks a request along this chain as a running trace, so
 * repeating that here would have said the same thing twice. This says the
 * other half of the claim instead — that the six links are *layers of one
 * fabric*, not six products — by building them into a single solid object the
 * reader watches assemble.
 */
function StackStage({ progress }: { progress: MotionValue<number> }) {
  const [active, setActive] = useState(0);

  useMotionValueEvent(progress, "change", (p) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length)));
    setActive(next);
  });

  const step = STEPS[active];
  const accent = accentAt(active);
  const sealed = active === STEPS.length - 1;

  return (
    <Shell className="w-full">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        {/* ---- left: the link being laid down ---- */}
        <div>
          <Eyebrow>{ARCHITECTURE.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-lg font-display font-bold leading-[1.06] tracking-[-0.03em] text-(length:--text-head)">
            {ARCHITECTURE.headline}
          </h2>

          {/* the six ticks, filling as each layer lands */}
          <div className="mt-8 flex gap-1.5" aria-hidden>
            {STEPS.map((s, i) => (
              <div key={s.num} className="h-0.5 flex-1 overflow-hidden bg-line">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: i <= active ? 1 : 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="h-full origin-left"
                  style={{ background: accentAt(i) }}
                />
              </div>
            ))}
          </div>

          {/* Fixed height: the swapping cards are absolutely positioned so one
              can leave while the next arrives, and without a reserved box the
              column would collapse between them. */}
          <div className="relative mt-8 h-[11rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="absolute inset-0"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-faint">{step.num}</span>
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: accent }}
                  >
                    Layer {active + 1} of {STEPS.length}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.25rem)] font-bold leading-none tracking-[-0.04em]">
                  {step.title}
                </h3>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                  {step.sub}
                </p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-mute lg:text-base">
                  {step.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center gap-3 border-t border-line pt-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Fabric
            </span>
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                sealed ? "text-verify" : "text-faint"
              }`}
            >
              {sealed ? "Sealed — six of six" : `Laying down… ${active + 1}/${STEPS.length}`}
            </span>
          </div>
        </div>

        {/* ---- right: the stack ----
            One shared perspective and one tipped stage, so all six plates
            share a vanishing point and read as a single object. */}
        <div
          aria-hidden
          className="relative mx-auto aspect-square w-full max-w-[30rem]"
          style={{ perspective: "1300px" }}
        >
          <div
            className="absolute inset-0"
            style={{
              transform: "rotateX(58deg) rotateZ(-38deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* the ground the fabric is built on */}
            <div
              className="absolute inset-[16%] rounded-[14px] border border-dashed"
              style={{ borderColor: "var(--line-2)" }}
            />
            {STEPS.map((s, i) => (
              <Plate key={s.num} progress={progress} i={i} activeIndex={active} />
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/**
 * Below the pin gate the same six layers become a plain ladder — every link
 * readable at once, nothing depending on a scroll position a phone would have
 * had to fake.
 */
function StackList() {
  return (
    <Shell className="py-20">
      <Reveal className="max-w-3xl">
        <Eyebrow>{ARCHITECTURE.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
          {ARCHITECTURE.headline}
        </h2>
        <p className="mt-5 text-sm leading-relaxed text-mute lg:text-base">
          {ARCHITECTURE.body}
        </p>
      </Reveal>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {STEPS.map((s, i) => (
          <Reveal key={s.num} amount={0.3}>
            <DepthCard
              glow={accentAt(i)}
              className="h-full rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2"
            >
              <div data-depth>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="h-2 w-2 rounded-full"
                    style={{ background: accentAt(i) }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                    Layer {s.num}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold leading-none tracking-[-0.035em]">
                  {s.title}
                </h3>
                <p
                  className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em]"
                  style={{ color: accentAt(i) }}
                >
                  {s.sub}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-mute">{s.body}</p>
              </div>
            </DepthCard>
          </Reveal>
        ))}
      </div>
    </Shell>
  );
}

export default function FabricStack() {
  const pinned = usePinnedMotion();

  if (!pinned) {
    return (
      <div className="border-b border-line">
        <StackList />
      </div>
    );
  }

  return (
    <Pinned length="560vh" className="border-b border-line">
      {(progress) => <StackStage progress={progress} />}
    </Pinned>
  );
}
