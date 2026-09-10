"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import Reveal from "../motion/Reveal";
import ScrambleText from "../motion/ScrambleText";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const LINKS = [
  {
    field: "Identity",
    value: "AP-Reconciliation-07",
    note: "Which agent — a unique identity with an owner, not a shared key.",
  },
  {
    field: "Authority",
    value: "Finance automation policy · approved",
    note: "Under whose authority, and who granted it.",
  },
  {
    field: "Resource",
    value: "Payments API · refund endpoint",
    note: "What it reached for, at the level of the call rather than the system.",
  },
  {
    field: "Decision",
    value: "Allowed within threshold",
    note: "What the policy said at the moment it was asked.",
  },
] as const;

const DIGEST = "7ad3f5bc1e94f288c914…8b03b4611c2ca590d4c1";

const COMPONENTS = ["identity", "policy", "authorization", "time", "action", "result"];

/** the pinned track, in viewport heights — the chain seals across most of it */
const TRACK_SVH = 320;

/** where the chain seals, and where the digest resolves after it */
const CHAIN_IN = 0.12;
const CHAIN_OUT = 0.76;
const DIGEST_AT = 0.82;

export default function ProofChain() {
  const trackRef = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();

  // the pin scrubs its own track; the stacked reading rides past on the viewport
  const pin = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const flow = useScroll({ target: trackRef, offset: ["start 88%", "end 55%"] });

  // one stable source: useSpring only attaches once, so it cannot be swapped
  const raw = useMotionValue(0);
  useMotionValueEvent(pin.scrollYProgress, "change", (v) => {
    if (pinned) raw.set(v);
  });
  useMotionValueEvent(flow.scrollYProgress, "change", (v) => {
    if (!pinned) raw.set(v);
  });
  useEffect(() => {
    raw.set(pinned ? pin.scrollYProgress.get() : flow.scrollYProgress.get());
  }, [pinned, raw, pin.scrollYProgress, flow.scrollYProgress]);

  const progress = useSpring(raw, {
    stiffness: 80,
    damping: 26,
    restDelta: 0.001,
  });

  const chain = useTransform(progress, [CHAIN_IN, CHAIN_OUT], [0, 1]);

  const [sealed, setSealed] = useState(reduced ? LINKS.length : 1);
  const [resolved, setResolved] = useState(Boolean(reduced));

  useMotionValueEvent(chain, "change", (p) => {
    if (reduced) return;
    // the record always opens on its first link — an empty chain reads as broken
    setSealed(Math.max(1, Math.min(LINKS.length, Math.floor(p * LINKS.length + 0.35))));
  });

  useMotionValueEvent(progress, "change", (p) => {
    if (reduced) return;
    setResolved(p >= DIGEST_AT);
  });

  const complete = sealed >= LINKS.length;

  return (
    <section
      ref={trackRef}
      className="relative border-t border-line"
      style={pinned ? { height: `${TRACK_SVH}svh` } : undefined}
    >
      <div
        className={
          pinned
            ? "sticky top-0 flex h-svh items-center overflow-hidden"
            : "relative overflow-hidden py-20 lg:py-28"
        }
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(52rem 34rem at 78% 8%, color-mix(in srgb, var(--brand-3) var(--wash-2), transparent), transparent 68%)",
          }}
        />

        <Shell className="relative w-full">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className={pinned ? "self-center" : "lg:sticky lg:top-28 lg:self-start"}>
              <Reveal mode="fade">
                <Eyebrow>Trust evidence</Eyebrow>
              </Reveal>
              <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
                <SplitText text="A verifiable chain from identity to action." />
              </h2>
              <Reveal delay={140}>
                <p className="mt-5 max-w-md text-base leading-relaxed text-mute lg:text-lg">
                  Know not only who logged in, but who or what performed a
                  consequential action — under what authority, against which
                  policy, and with what result.
                </p>
              </Reveal>
              <Reveal delay={220}>
                <div className="mt-7">
                  <ArrowLink href="/why-fidar">Why this matters</ArrowLink>
                </div>
              </Reveal>

              {pinned && <SealMeter progress={progress} sealed={sealed} />}
            </div>

            <Record
              sealed={sealed}
              complete={complete}
              resolved={resolved}
              chain={chain}
              progress={progress}
              reduced={Boolean(reduced)}
              compact={pinned}
            />
          </div>
        </Shell>
      </div>
    </section>
  );
}

/** the pin's own scrub bar, so the reader can see how much chain is left */
function SealMeter({
  progress,
  sealed,
}: {
  progress: MotionValue<number>;
  sealed: number;
}) {
  const width = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <div className="mt-10 hidden lg:block">
      <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
        <span>Sealing the record</span>
        <span>
          {String(sealed).padStart(2, "0")} / {String(LINKS.length).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-3 h-px w-full bg-line">
        <motion.div
          className="h-px origin-left"
          style={{ width, background: "var(--brand-gradient)" }}
        />
      </div>
    </div>
  );
}

function Record({
  sealed,
  complete,
  resolved,
  chain,
  progress,
  reduced,
  compact,
}: {
  sealed: number;
  complete: boolean;
  resolved: boolean;
  chain: MotionValue<number>;
  progress: MotionValue<number>;
  reduced: boolean;
  compact: boolean;
}) {
  const spine = useTransform(progress, [CHAIN_IN - 0.02, CHAIN_OUT], [0, 1]);

  return (
    <div
      className={`relative rounded-[clamp(1.25rem,2.4vw,1.75rem)] border border-line bg-canvas-2 ${
        compact ? "p-6 sm:p-7 lg:p-8" : "p-6 sm:p-8 lg:p-10"
      }`}
    >
      <div
        className={`flex flex-col items-start gap-3 border-b border-line sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
          compact ? "pb-4" : "pb-5"
        }`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
          Cryptographic action proof
        </span>
        <span
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-500"
          style={{
            borderColor: complete ? "var(--verify)" : "var(--line-2)",
            color: complete ? "var(--verify)" : "var(--faint)",
          }}
        >
          <span className="relative flex h-1.5 w-1.5">
            {complete && (
              <span className="animate-ping-soft absolute inset-0 rounded-full bg-verify" />
            )}
            <span
              className="relative h-1.5 w-1.5 rounded-full transition-colors duration-500"
              style={{ background: complete ? "var(--verify)" : "var(--line-2)" }}
            />
          </span>
          {complete ? "Proof valid" : `Sealing ${sealed}/${LINKS.length}`}
        </span>
      </div>

      <ol className="relative mt-2">
        <div
          aria-hidden
          className={`absolute left-[9px] w-px bg-line ${
            compact ? "bottom-[clamp(0.9rem,2.4svh,1.5rem)] top-[clamp(0.9rem,2.4svh,1.5rem)]" : "bottom-6 top-6"
          }`}
        >
          <motion.div
            className="h-full w-full origin-top"
            style={{
              scaleY: reduced ? 1 : spine,
              background:
                "linear-gradient(180deg, var(--brand-1), var(--brand-3), var(--brand-5))",
            }}
          />
        </div>

        {LINKS.map((link, i) => {
          const on = i < sealed;
          return (
            <li
              key={link.field}
              className={`relative flex gap-4 sm:gap-5 ${
                compact ? "py-[clamp(0.6rem,1.6svh,1.25rem)]" : "py-5"
              }`}
            >
              <motion.span
                aria-hidden
                animate={reduced ? undefined : { scale: on ? 1 : 0.7, opacity: on ? 1 : 0.5 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="relative z-10 mt-1 grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full border bg-canvas-2"
                style={{ borderColor: on ? "var(--brand)" : "var(--line-2)" }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
                  style={{ background: on ? "var(--brand)" : "var(--line-2)" }}
                />
              </motion.span>

              <motion.div
                animate={reduced ? undefined : { opacity: on ? 1 : 0.4, x: on ? 0 : -6 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="min-w-0"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  {link.field}
                </span>
                <p
                  className="mt-1 font-display text-base font-bold tracking-[-0.02em] transition-colors duration-500"
                  style={{ color: on ? "var(--ink)" : "var(--faint)" }}
                >
                  {link.value}
                </p>
                <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-mute">
                  {link.note}
                </p>
              </motion.div>
            </li>
          );
        })}
      </ol>

      <div className={`border-t border-line ${compact ? "mt-3 pt-5" : "mt-4 pt-6"}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
            Digest
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            {COMPONENTS.join(" · ")}
          </span>
        </div>

        <motion.div
          animate={reduced ? undefined : { opacity: resolved ? 1 : 0.28 }}
          transition={{ duration: 0.6, ease: EASE }}
          className={compact ? "mt-3" : "mt-4"}
        >
          <p className="break-all font-mono text-[13px] leading-relaxed text-ink sm:text-sm">
            {resolved ? (
              <ScrambleText text={DIGEST} speed={9} />
            ) : (
              <span className="text-faint">{DIGEST.replace(/[0-9a-f]/g, "·")}</span>
            )}
          </p>

          <div
            className={`h-[3px] w-full overflow-hidden rounded-full bg-panel-2 ${
              compact ? "mt-3" : "mt-4"
            }`}
          >
            <motion.div
              className="h-full w-full origin-left rounded-full"
              style={{ scaleX: reduced ? 1 : chain, background: "var(--brand-gradient)" }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
