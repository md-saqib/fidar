"use client";

import { motion, useReducedMotion } from "motion/react";
import { DEMO_HREF } from "@/lib/site";
import { useTheme } from "@/lib/useTheme";
import Breadcrumb from "../Breadcrumb";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Button, Eyebrow, Shell } from "../ui";
import { AgentIcon, MachineIcon, PeopleIcon } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;

const ACTORS = [
  { label: "People", Icon: PeopleIcon, color: "var(--brand-1)" },
  { label: "Machines", Icon: MachineIcon, color: "var(--brand-3)" },
  { label: "AI agents", Icon: AgentIcon, color: "var(--brand-5)" },
];

const PILLARS = ["Identity", "Authority", "Accountability"];

// column centres on a 300-wide box, so each thread drops from under its tile
const THREADS = [50, 150, 250];

export default function WhyHero() {
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";

  return (
    <section
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative overflow-hidden border-b border-line pb-16 pt-28 lg:flex lg:min-h-svh lg:items-center lg:pb-20 lg:pt-30"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50rem 34rem at 78% 40%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 66%), radial-gradient(36rem 26rem at 0% 100%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(55% 60% at 76% 45%, black 0%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(55% 60% at 76% 45%, black 0%, transparent 78%)",
        }}
      />

      <Shell className="relative w-full">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Why Fidar" }]} />

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
              className="mt-8"
            >
              <Eyebrow>Why Fidar / Built for what comes next</Eyebrow>
            </motion.div>

            <h1 className="mt-5 font-display type-display">
              <span className="block">
                <SplitText text="The future cannot run on yesterday’s" trigger="mount" delay={0.15} />
              </span>
              <span className="block">
                <LineReveal text="trust architecture." trigger="mount" delay={0.55} className="brand-text" />
              </span>
            </h1>

            <Reveal delay={420} className="mt-6 max-w-xl">
              <p className="text-base leading-relaxed text-mute lg:text-lg">
                Fidar builds trust at the foundation—a cryptographic trust fabric for what comes next, where every
                identity is verifiable, every action is governed and trust is continuously proven.
              </p>
            </Reveal>

            <Reveal delay={520} className="mt-9">
              <div className="flex flex-wrap items-center gap-3">
                <Button href={DEMO_HREF}>Book a Demo</Button>
                <Button href="#trust-fabric" variant="ghost">
                  Explore the Trust Fabric
                </Button>
              </div>
            </Reveal>
          </div>

          <FabricDiagram reduced={Boolean(reduced)} />
        </div>
      </Shell>
    </section>
  );
}

function FabricDiagram({ reduced }: { reduced: boolean }) {
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.35, ease: EASE }}
      className="relative mx-auto w-full max-w-[34rem]"
      aria-label="People, machines and AI agents converging on one cryptographic foundation"
      role="img"
    >
      <div className="grid grid-cols-3 gap-3">
        {ACTORS.map(({ label, Icon, color }, i) => (
          <motion.div
            key={label}
            initial={reduced ? false : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 + i * 0.1, ease: EASE }}
            className="relative flex flex-col items-center gap-3 rounded-2xl border border-line bg-canvas-2/80 px-3 py-5 backdrop-blur"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink">{label}</span>
          </motion.div>
        ))}
      </div>

      <svg aria-hidden viewBox="0 0 300 72" preserveAspectRatio="none" className="block h-[4.5rem] w-full" fill="none">
        {THREADS.map((x, i) => {
          const d = `M ${x} 0 C ${x} 40, 150 30, 150 72`;
          return (
            <g key={x}>
              <path d={d} stroke="var(--line-2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <path
                d={d}
                stroke={ACTORS[i].color}
                strokeWidth="1.6"
                vectorEffect="non-scaling-stroke"
                className={reduced ? undefined : "animate-flow"}
                style={{ animationDuration: `${1.4 + i * 0.2}s` }}
              />
            </g>
          );
        })}
      </svg>

      <div className="relative isolate overflow-hidden rounded-3xl p-px">
        <span
          aria-hidden
          className={`absolute left-1/2 top-1/2 -z-10 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 ${reduced ? "" : "animate-orbit"}`}
          style={{
            animationDuration: "8s",
            background:
              "conic-gradient(from 0deg, transparent 0deg, var(--brand-1) 70deg, var(--brand-3) 130deg, var(--brand-5) 180deg, transparent 240deg)",
          }}
        />
        <span aria-hidden className="absolute inset-0 -z-20 bg-line-2" />

        <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-canvas-2 px-6 py-8 text-center sm:px-8">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(70% 90% at 50% 0%, color-mix(in srgb, var(--brand-3) calc(16% * var(--bloom) + 6%), transparent), transparent 70%)",
            }}
          />
          <p className="relative font-mono text-[10px] uppercase tracking-[0.24em] text-faint">One cryptographic foundation</p>
          <p className="relative mt-3 font-display text-[clamp(1.75rem,3vw,2.4rem)] font-bold leading-none tracking-[-0.045em] text-ink">
            Fidar <span className="brand-text">Trust Fabric</span>
          </p>

          <div className="relative mt-6 flex flex-wrap justify-center gap-2">
            {PILLARS.map((p, i) => (
              <motion.span
                key={p}
                initial={reduced ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1 + i * 0.12, ease: EASE }}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: ACTORS[i].color }} />
                {p}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
        Cryptographic by design · Algorithm-agile · Post-quantum-ready
      </p>
    </motion.div>
  );
}
