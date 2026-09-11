"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";
import TeamDossier, { type Rect } from "./TeamDossier";
import { PEOPLE, TEAM_INTRO, type Person } from "./team-data";

const EASE = [0.16, 1, 0.3, 1] as const;

const RAMP = ["var(--brand-1)", "var(--brand-3)", "var(--brand-5)"] as const;

function Card({
  p,
  i,
  onOpen,
  hidePortrait,
}: {
  p: Person;
  i: number;
  onOpen: (from: Rect | null, opener: HTMLButtonElement) => void;
  hidePortrait: boolean;
}) {
  const frameRef = useRef<HTMLSpanElement>(null);

  return (
    <DepthCard
      glow={RAMP[i % RAMP.length]}
      intensity={5}
      lift={12}
      className="h-full overflow-hidden rounded-2xl border border-line bg-canvas-2 transition-colors duration-500 hover:border-line-2"
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${p.name}, ${p.role} — view profile`}
        onClick={(e) => {
          const r = frameRef.current?.getBoundingClientRect();
          onOpen(r ? { left: r.left, top: r.top, width: r.width, scrollY: window.scrollY } : null, e.currentTarget);
        }}
        className="relative flex h-full w-full flex-col p-5 text-left lg:p-6"
      >
        <span ref={frameRef} className="relative block aspect-square w-full overflow-hidden rounded-xl bg-panel-2">
          <img
            src={p.photo}
            alt=""
            width={720}
            height={720}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
              hidePortrait ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
            style={{ background: "var(--brand-gradient)" }}
          />
        </span>

        <span data-depth className="mt-6 block">
          <span className="block font-display text-xl font-bold tracking-[-0.03em] text-ink">{p.name}</span>
          <span className="mt-1.5 block text-sm text-mute">{p.role}</span>
        </span>

        <span className="mt-5 block border-t border-line pt-4 text-[13px] leading-relaxed text-mute">
          {p.expertise[0].lead}
        </span>

        <span className="mt-auto flex items-center gap-1.5 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-faint transition-colors duration-300 group-hover:text-ink">
          View profile
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </span>
      </button>
    </DepthCard>
  );
}

export default function Team() {
  const reduced = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);
  // only set by a card click; stepping with the arrows cross-fades in place
  const [origin, setOrigin] = useState<Rect | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const open = PEOPLE.find((p) => p.id === openId) ?? null;

  const step = useCallback((delta: number) => {
    setOrigin(null);
    setOpenId((current) => {
      const i = PEOPLE.findIndex((p) => p.id === current);
      if (i === -1) return current;
      return PEOPLE[(i + delta + PEOPLE.length) % PEOPLE.length].id;
    });
  }, []);

  const close = useCallback(() => {
    setOpenId(null);
    setOrigin(null);
    opener.current?.focus();
  }, []);

  return (
    <section id="team" className="relative scroll-mt-20 overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-16">
          <Reveal>
            <Eyebrow>The team</Eyebrow>
            <h2 className="mt-5 font-display type-head">
              <SplitText text={"We are problem solvers.\nWe are innovators."} />
              <span className="block">
                <LineReveal text="We are trust builders." delay={0.35} className="brand-text" />
              </span>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <p className="max-w-xl text-base leading-relaxed text-mute lg:text-lg">{TEAM_INTRO}</p>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4" style={{ perspective: "1400px" }}>
          {PEOPLE.map((p, i) => (
            <motion.li
              key={p.id}
              initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, delay: i * 0.09, ease: EASE }}
              style={{ transformStyle: "preserve-3d" }}
              className="h-full"
            >
              <Card
                p={p}
                i={i}
                hidePortrait={openId === p.id}
                onOpen={(from, el) => {
                  opener.current = el;
                  setOrigin(from);
                  setOpenId(p.id);
                }}
              />
            </motion.li>
          ))}
        </ul>
      </Shell>

      {/* outside the transformed cards, or the fixed overlay would be trapped inside them */}
      <TeamDossier person={open} origin={origin} onClose={close} onStep={step} />
    </section>
  );
}
