"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import { RollingValue } from "../veri5/ThreatStats";
import { AgentIcon, FingerprintIcon, KeyIcon } from "../why/icons";

const EASE = [0.16, 1, 0.3, 1] as const;

const GAPS = [
  {
    label: "Identity",
    title: "Identity can be compromised.",
    body: "Stolen credentials and impersonation put customer accounts, workforce access and transactions at risk.",
    Icon: FingerprintIcon,
    color: "var(--brand-1)",
    stat: "85%+",
    caption: "of fraudulent verification attempts involved impersonation.",
    source: "Veriff, 2026 Fraud Report findings",
  },
  {
    label: "Access",
    title: "Access can exceed authority.",
    body: "Excessive permissions and disconnected controls leave sensitive applications and data exposed.",
    Icon: KeyIcon,
    color: "var(--brand-3)",
    stat: "109:1",
    caption: "machine-to-human identity ratio reported in a global survey.",
    source: "Palo Alto Networks, 2026 Identity Security Landscape",
  },
  {
    label: "Autonomy",
    title: "AI can act without oversight.",
    body: "Shadow agents and unchecked actions create gaps in visibility, control and accountability.",
    Icon: AgentIcon,
    color: "var(--brand-5)",
    stat: "97%",
    caption: "of organizations reporting an AI model or application breach lacked proper AI access controls.",
    source: "IBM, 2025 Cost of a Data Breach Report",
  },
];

export default function TrustGap() {
  const reduced = Boolean(useReducedMotion());
  const statsRef = useRef<HTMLDivElement>(null);
  const play = useInView(statsRef, { once: true, amount: 0.3 });

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(44rem 28rem at 100% 0%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 66%), radial-gradient(40rem 26rem at 0% 100%, color-mix(in srgb, var(--brand-5) calc(var(--wash-2) * 0.7), transparent), transparent 64%)",
        }}
      />

      <Shell className="relative">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <Reveal mode="fade">
              <Eyebrow>The trust gap</Eyebrow>
            </Reveal>
            <h2 className="mt-5 font-display type-head">
              <span className="block">
                <SplitText text="More identities. More access." />
              </span>
              <span className="block">
                <LineReveal text="Less control." delay={0.25} className="brand-text" />
              </span>
            </h2>
          </div>
          <Reveal delay={160}>
            <p className="max-w-xl text-base leading-relaxed text-mute lg:pb-1.5 lg:text-lg">
              Customers, employees and AI agents connect to critical systems every day. The challenge is knowing who—or what—to trust, what they can
              access, and who is accountable.
            </p>
          </Reveal>
        </div>

        {/* two rows flowing by column, so cards share a height and the numbers share a baseline */}
        <div
          ref={statsRef}
          className="mt-12 grid gap-x-4 md:grid-flow-col md:grid-cols-3 md:grid-rows-[auto_auto] lg:mt-16 lg:gap-x-5"
          style={{ perspective: "1400px" }}
        >
          {GAPS.map((g, i) => [
              <motion.div
                key={`${g.label}-card`}
                initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: EASE }}
                style={{ transformStyle: "preserve-3d" }}
                className={i > 0 ? "mt-4 md:mt-0" : undefined}
              >
                <DepthCard
                  glow={g.color}
                  intensity={5}
                  lift={12}
                  className="h-full overflow-hidden rounded-2xl border border-line bg-canvas-2 transition-colors duration-500 hover:border-line-2"
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 z-10 h-px" style={{ background: `linear-gradient(90deg, transparent, ${g.color}, transparent)` }} />
                  <div data-depth className="relative p-6 lg:p-7">
                    <div className="flex items-center justify-between">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl"
                        style={{ color: g.color, background: `color-mix(in srgb, ${g.color} 12%, transparent)` }}
                      >
                        <g.Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                        {String(i + 1).padStart(2, "0")} / {g.label}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold normal-case leading-snug tracking-[-0.03em] lg:text-2xl">{g.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-mute lg:text-[15px]">{g.body}</p>
                  </div>
                </DepthCard>
              </motion.div>,

              <dl
                key={`${g.label}-stat`}
                className={`relative mt-6 border-t border-line px-1 pt-7 max-md:order-1 lg:mt-8 lg:pt-8 ${i === 0 ? "max-md:mt-12" : "max-md:mt-10"}`}
              >
                <motion.span
                  aria-hidden
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={play || reduced ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.9, delay: 0.4 + i * 0.1, ease: EASE }}
                  className="absolute -top-px left-0 block h-[2px] w-16 origin-left"
                  style={{ background: g.color }}
                />
                <dt className="sr-only">{`${g.stat} ${g.caption}`}</dt>
                <dd aria-hidden>
                  <span
                    className="block font-display text-[clamp(3rem,5.5vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.055em]"
                    style={{ color: g.color }}
                  >
                    <RollingValue value={g.stat} play={play} reduced={reduced} />
                  </span>
                  <span className="mt-4 block max-w-xs text-sm leading-relaxed text-ink lg:text-[15px]">{g.caption}</span>
                </dd>
                <dd className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-faint">
                  Source · <span className="normal-case tracking-normal">{g.source}</span>
                </dd>
              </dl>,
            ])}
        </div>
      </Shell>
    </section>
  );
}
