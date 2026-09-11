"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const PILLARS = [
  {
    num: "01",
    label: "Our Vision",
    statement:
      "To create a trusted digital world where every human and AI identity can interact securely, seamlessly and accountably.",
    body: "A world where technology strengthens confidence, protects digital trust and enables innovation without compromising security.",
    tint: "var(--human)",
    drift: [20, -20],
  },
  {
    num: "02",
    label: "Our Mission",
    statement:
      "To build the cryptographic trust infrastructure that enables institutions to secure every identity and govern every action.",
    body: "We deliver passwordless, phishing-resistant and breach-resilient technologies that protect customers and workforces while enabling the safe adoption of autonomous AI agents.",
    tint: "var(--agent)",
    // starts lower and settles level, so stacked cards never overlap
    drift: [80, -20],
  },
] as const;

type Pillar = (typeof PILLARS)[number];

function PillarCard({
  p,
  i,
  progress,
}: {
  p: Pillar;
  i: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const y = useTransform(progress, [0, 1], [...p.drift]);

  return (
    <motion.div style={reduced ? undefined : { y }} className="h-full">
      <Reveal mode={i === 0 ? "left" : "right"} delay={i * 120} className="h-full">
        <DepthCard
          glow={p.tint}
          intensity={6}
          lift={16}
          className="h-full overflow-hidden rounded-2xl border border-line bg-canvas-2 p-8 transition-colors duration-500 hover:border-line-2 lg:p-10"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-3 -top-8 select-none font-display text-[9rem] font-bold leading-none tracking-tighter text-ink/[0.04] transition-colors duration-500 group-hover:text-ink/[0.07]"
          >
            {p.num}
          </span>

          <div data-depth className="relative flex h-full flex-col">
            <div className="flex items-center gap-4">
              <h2>
                <Eyebrow>{p.label}</Eyebrow>
              </h2>
              <motion.span
                aria-hidden
                initial={reduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1.1, delay: 0.3 + i * 0.12, ease: EASE }}
                className="h-px flex-1 origin-left"
                style={{ background: `linear-gradient(90deg, ${p.tint}, transparent)` }}
              />
            </div>

            <p className="mt-8 font-display text-[clamp(1.4rem,2.3vw,2rem)] leading-[1.2] tracking-[-0.03em]">
              <SplitText text={p.statement} delay={0.2 + i * 0.12} stagger={0.03} />
            </p>

            <Reveal delay={450 + i * 120} className="mt-auto">
              <p className="mt-8 max-w-lg border-t border-line pt-6 text-sm leading-relaxed text-mute lg:text-base">
                {p.body}
              </p>
            </Reveal>
          </div>
        </DepthCard>
      </Reveal>
    </motion.div>
  );
}

export default function VisionMission() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-b border-line py-20 lg:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(44rem 26rem at 0% 20%, color-mix(in srgb, var(--human) var(--wash-1), transparent), transparent 66%), radial-gradient(44rem 26rem at 100% 80%, color-mix(in srgb, var(--agent) var(--wash-1), transparent), transparent 66%)",
        }}
      />

      <Shell className="relative">
        <div
          className="grid gap-4 lg:grid-cols-2 lg:gap-5"
          style={{ perspective: "1400px" }}
        >
          {PILLARS.map((p, i) => (
            <PillarCard key={p.num} p={p} i={i} progress={scrollYProgress} />
          ))}
        </div>
      </Shell>
    </section>
  );
}
