"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef } from "react";
import { DEMO_HREF } from "@/lib/site";
import { useCurtainLifted } from "@/lib/curtain";
import useMediaQuery from "@/lib/useMediaQuery";
import { useTheme } from "@/lib/useTheme";
import ScrambleText from "../motion/ScrambleText";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Button, Shell } from "../ui";
import HeroVideo from "./HeroVideo";

const EASE = [0.16, 1, 0.3, 1] as const;

const FRAME = {
  wide: { top: 0.17, right: 0.04, bottom: 0.13, left: 0.52 },
  narrow: { right: 0.05, bottom: 0.05, left: 0.05 },
};

/** the copy layer's top padding, per width — it clears the fixed bar */
const COPY_TOP = { wide: 72, narrow: 88 };

/** breathing room between the bottom of the copy and the top of the frame */
const COPY_GAP = 18;

/** the frame never gets squeezed below this, however tall the copy runs */
const MIN_FRAME_H = 190;

export default function Hero() {
  const trackRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const revealed = useCurtainLifted();
  const dark = useTheme() === "dark";

  const pinned = !reduced;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const copyY = useTransform(scrollYProgress, [0, 0.45], [0, -80]);
  const copyOpacity = useTransform(scrollYProgress, [0.02, 0.34], [1, 0]);
  const copyScale = useTransform(scrollYProgress, [0, 0.34], [1, 0.94]);
  const copyBlurPx = useTransform(scrollYProgress, [0.02, 0.34], [0, 7]);
  const copyBlur = useMotionTemplate`blur(${copyBlurPx}px)`;
  const cueOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);

  const openness = useTransform(scrollYProgress, [0.1, 0.72], [0, 1]);

  const startTop = useMotionValue(0);
  const startRight = useMotionValue(0);
  const startBottom = useMotionValue(0);
  const startLeft = useMotionValue(0);

  const stickyRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => {
      const stage = stickyRef.current;
      if (!stage) return;
      const h = stage.offsetHeight;
      const w = stage.offsetWidth;

      if (wide) {
        startTop.set(h * FRAME.wide.top);
        startRight.set(w * FRAME.wide.right);
        startBottom.set(h * FRAME.wide.bottom);
        startLeft.set(w * FRAME.wide.left);
        return;
      }

      const copyH = copyRef.current?.offsetHeight ?? 0;
      const bottom = h * FRAME.narrow.bottom;
      startTop.set(
        Math.min(COPY_TOP.narrow + copyH + COPY_GAP, h - bottom - MIN_FRAME_H),
      );
      startRight.set(w * FRAME.narrow.right);
      startBottom.set(bottom);
      startLeft.set(w * FRAME.narrow.left);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (copyRef.current) ro.observe(copyRef.current);
    if (stickyRef.current) ro.observe(stickyRef.current);
    // a late webfont reflows the headline after everything else has settled
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [wide, revealed, startTop, startRight, startBottom, startLeft]);

  const shrink = ([o, s]: number[]) => s * (1 - o);
  const topPx = useTransform([openness, startTop], shrink);
  const rightPx = useTransform([openness, startRight], shrink);
  const bottomPx = useTransform([openness, startBottom], shrink);
  const leftPx = useTransform([openness, startLeft], shrink);

  const top = useMotionTemplate`${topPx}px`;
  const right = useMotionTemplate`${rightPx}px`;
  const bottom = useMotionTemplate`${bottomPx}px`;
  const left = useMotionTemplate`${leftPx}px`;

  const stageOpacity = useTransform(openness, [0, 0.8], [1, 0]);

  return (
    <section
      ref={trackRef}
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative"
      style={pinned ? { height: wide ? "260svh" : "230svh" } : undefined}
    >
      <div
        ref={stickyRef}
        className={
          pinned
            ? "sticky top-0 h-svh overflow-hidden"
            : "relative overflow-hidden pb-16 pt-[104px]"
        }
      >
        <motion.div
          aria-hidden
          style={reduced || !pinned ? undefined : { opacity: stageOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(58rem 34rem at 78% -8%, color-mix(in srgb, var(--brand-1) var(--wash-1), transparent), transparent 64%), radial-gradient(44rem 30rem at 2% 108%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 62%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
              backgroundSize: "78px 78px",
              maskImage: "radial-gradient(80% 70% at 72% 45%, black 0%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(80% 70% at 72% 45%, black 0%, transparent 78%)",
            }}
          />
        </motion.div>

        {/* ---------- the copy ---------- */}
        <motion.div
          style={
            reduced
              ? undefined
              : { y: copyY, opacity: copyOpacity, scale: copyScale, filter: copyBlur }
          }
          className={
            pinned
              ? `pointer-events-none absolute inset-0 z-10 flex flex-col ${
                  wide ? "justify-center pt-[72px]" : "justify-start pt-[88px]"
                }`
              : "relative z-10"
          }
        >
          <Shell>
            <div
              ref={copyRef}
              key={revealed ? "revealed" : "idle"}
              className={pinned && wide ? "pointer-events-auto max-w-[46%]" : "pointer-events-auto"}
            >
              <motion.span
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
                className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-mute"
              >
                <span
                  aria-hidden
                  className="h-[6px] w-[6px] shrink-0 rounded-full"
                  style={{ background: "var(--brand-gradient)" }}
                />
                The cryptographic trust fabric
              </motion.span>

              <h1 className="mt-5 font-display font-bold leading-[0.96] tracking-[-0.038em] text-(length:--text-hero)">
                <span className="block">
                  <SplitText text="Trust every identity." delay={0.3} trigger="mount" />
                </span>
                <span className="block">
                  <LineReveal
                    text="Govern every action."
                    delay={0.52}
                    trigger="mount"
                    className="brand-text"
                  />
                </span>
              </h1>

              <motion.p
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.72, ease: EASE }}
                className="mt-6 max-w-xl text-sm leading-relaxed text-mute lg:text-base"
              >
                Fidar connects human identity, high-assurance customer authentication,
                Zero Trust application access and AI agent governance through one
                cryptographic trust fabric.
              </motion.p>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.86, ease: EASE }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Button href="/platform">Explore the Platform</Button>
                <Button href={DEMO_HREF} variant="ghost">
                  Book a Demo
                </Button>
              </motion.div>
            </div>
          </Shell>
        </motion.div>

        {pinned ? (
          <motion.div
            className="z-20"
            data-dark-stage={dark ? undefined : ""}
            style={{ position: "absolute", top, right, bottom, left }}
          >
            <HeroVideo openness={openness} revealed={revealed} />
          </motion.div>
        ) : (
          <Shell className="mt-10">
            <div className="mx-auto aspect-[4/3] w-full sm:aspect-[16/9]">
              <HeroVideo openness={openness} revealed={revealed} />
            </div>
          </Shell>
        )}

        {pinned && wide && (
          <motion.div
            style={{ opacity: cueOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-7 z-10"
          >
            <Shell className="flex items-center gap-3">
              <span aria-hidden className="relative h-9 w-px overflow-hidden bg-line-2">
                <motion.span
                  animate={{ y: ["-100%", "100%"] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-x-0 h-1/2"
                  style={{ background: "var(--brand-gradient)" }}
                />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                <ScrambleText text="Scroll — humans, machines and agents, all accountable" />
              </span>
            </Shell>
          </motion.div>
        )}
      </div>
    </section>
  );
}
