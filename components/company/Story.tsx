"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import ScrubText from "../motion/ScrubText";
import SplitText from "../motion/SplitText";
import ThreadWeave from "../motion/ThreadWeave";
import { Eyebrow, Shell } from "../ui";

const STORY = {
  eyebrow: "Our Story",
  headline: "Machines would act. Agents would decide. The security model needed to evolve.",
  body: "Fidar started by solving one of the hardest problems in fraud prevention: distinguishing a genuine customer from a malicious actor across digital channels. As AI agents began accessing data, calling tools and making decisions on their own, it became clear that the same discipline — cryptographic proof of identity, applied continuously — was needed for machines too. Identi5, Authi5 and Agenti5 are the result: one cryptographic trust fabric, built for both.",
  missionLabel: "Our Mission",
  mission:
    "Make every digital identity verifiable, every action governable, and every interaction trustworthy.",
} as const;

/**
 * The founding story, with the mission pulled out beside it.
 *
 * The two columns move at different rates as the section passes, so the
 * mission card rises against the prose rather than sitting level with it —
 * the mission is the conclusion the story arrives at, and the parallax is what
 * gives it that weight without setting it in a larger face.
 *
 * The card carries its own weave, masked to a corner: it is the only place on
 * the interior pages where the fabric appears inside a surface rather than
 * behind one, which is what marks it as the statement of the page.
 */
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
    <section
      ref={ref}
      className="relative overflow-hidden border-b border-line py-20 lg:py-32"
    >
      <Shell>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <motion.div style={reduced ? undefined : { y: proseY }}>
            <Reveal>
              <Eyebrow>{STORY.eyebrow}</Eyebrow>
              <h2 className="mt-5 font-display font-bold leading-[1.06] tracking-[-0.035em] text-(length:--text-head)">
                <SplitText text={STORY.headline} />
              </h2>
              {/* the founding story reads at the pace it is scrolled through */}
              <ScrubText
                text={STORY.body}
                className="mt-6 max-w-xl text-sm leading-relaxed text-ink lg:text-lg"
              />
            </Reveal>
          </motion.div>

          <motion.div
            style={reduced ? undefined : { y: cardY }}
            className="lg:pt-2"
          >
            <Reveal delay={150}>
              <DepthCard
                intensity={7}
                lift={18}
                className="overflow-hidden rounded-2xl border border-line bg-canvas-2 p-8 lg:p-9"
              >
                {/* the fabric, kept to the lower corner so it never runs
                    behind the mission statement itself */}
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
                    background:
                      "linear-gradient(90deg, var(--human), var(--agent))",
                  }}
                />

                <div data-depth="far" className="relative">
                  <Eyebrow>{STORY.missionLabel}</Eyebrow>
                  <p className="mt-5 font-display text-lg leading-snug tracking-[-0.02em] lg:text-xl">
                    {STORY.mission}
                  </p>
                </div>
              </DepthCard>
            </Reveal>
          </motion.div>
        </div>
      </Shell>
    </section>
  );
}
