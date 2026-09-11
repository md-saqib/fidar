"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import ScrambleText from "../motion/ScrambleText";
import ScrubText from "../motion/ScrubText";
import SplitText, { LineReveal } from "../motion/SplitText";
import ThreadWeave from "../motion/ThreadWeave";
import { Eyebrow, Shell } from "../ui";

const PROFILE = {
  eyebrow: "Company Profile",
  headline: "Fidar is a digital trust company.",
  founded:
    "Founded by seasoned leaders in anti-fraud, identity and cybersecurity, Fidar combines deep industry expertise with breakthrough, breach-resilient technologies to address today’s threats and prepare institutions for the post-quantum, agentic era.",
  nameLabel: "Our name",
  meaning: "Meaning “to trust”",
  purpose: "It reflects our purpose: to strengthen digital trust in a world where human, machine and AI identities are increasingly interconnected.",
  closing: ["At Fidar, we protect more than identities —", "we protect the trust that powers the digital economy."],
} as const;

export default function Story() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const cardY = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const proseY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  return (
    <section ref={ref} className="relative overflow-hidden border-b border-line py-20 lg:py-32">
      <Shell>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <motion.div style={reduced ? undefined : { y: proseY }}>
            <Reveal>
              <Eyebrow>{PROFILE.eyebrow}</Eyebrow>
              <h2 className="mt-5 font-display type-head">
                <SplitText text={PROFILE.headline} />
              </h2>
              {/* the founding line reads at the pace it is scrolled through */}
              <ScrubText text={PROFILE.founded} className="mt-6 max-w-xl text-sm leading-relaxed text-ink lg:text-lg" />
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-mute lg:text-base">
                Through the <span className="font-medium text-ink">Fidar Trust Fabric</span>, we enable institutions to secure every identity, govern
                every action and maintain accountability across customers, workforces and autonomous AI agents.
              </p>
            </Reveal>
          </motion.div>

          <motion.div style={reduced ? undefined : { y: cardY }} className="lg:pt-2">
            <Reveal delay={150}>
              <DepthCard intensity={7} lift={18} className="overflow-hidden rounded-2xl border border-line bg-canvas-2 p-8 lg:p-10">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(80%_70%_at_100%_100%,black,transparent)]"
                >
                  <ThreadWeave className="h-full w-full" intensity={0.5} />
                </div>

                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px"
                  style={{
                    background: "linear-gradient(90deg, var(--human), var(--agent))",
                  }}
                />

                <div data-depth="far" className="relative">
                  <Eyebrow>{PROFILE.nameLabel}</Eyebrow>
                  <p className="mt-6 font-display text-[clamp(3.5rem,8vw,5.75rem)] leading-none type-strong">
                    <LineReveal text="Fidar" delay={0.2} className="brand-text" />
                  </p>
                  <ScrambleText
                    text={PROFILE.meaning}
                    speed={16}
                    className="mt-4 block whitespace-pre font-mono text-xs uppercase tracking-[0.24em] text-mute"
                  />
                  <p className="mt-8 border-t border-line pt-6 text-base leading-relaxed text-mute lg:text-lg">{PROFILE.purpose}</p>
                </div>
              </DepthCard>
            </Reveal>
          </motion.div>
        </div>

        <Reveal mode="blur" className="mt-16 border-t border-line pt-10 lg:mt-24 lg:pt-14">
          <p className="max-w-5xl font-display text-[clamp(1.4rem,2.8vw,2.25rem)] leading-[1.15] tracking-[-0.035em]">
            <span className="block capitalize">{PROFILE.closing[0]}</span>
            <span className="block">
              <LineReveal text={PROFILE.closing[1]} delay={0.25} className="brand-text" />
            </span>
          </p>
        </Reveal>
      </Shell>
    </section>
  );
}
