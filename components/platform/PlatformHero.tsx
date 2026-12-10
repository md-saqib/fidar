"use client";

import { motion, useReducedMotion } from "motion/react";
import { DEMO_HREF } from "@/lib/site";
import { useTheme } from "@/lib/useTheme";
import Breadcrumb from "../Breadcrumb";
import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Button, Eyebrow, Shell } from "../ui";
import PlaneHub from "./PlaneHub";

const EASE = [0.16, 1, 0.3, 1] as const;

const CRUMBS = [{ label: "Home", href: "/" }, { label: "Platform" }] as const;

export default function PlatformHero() {
  const reduced = useReducedMotion();
  const dark = useTheme() === "dark";

  // --hub is whatever height the header leaves on a wide screen, so the whole hero lands in one view
  return (
    <section
      data-dark-stage={dark ? "" : undefined}
      className="stage-surface relative overflow-hidden border-b border-line pb-12 pt-28 [--core:min(var(--hub),32vw)] [--hub:clamp(21rem,calc(100svh-33rem),36rem)] lg:pb-10 lg:pt-30"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(56rem 32rem at 50% 80%, color-mix(in srgb, var(--brand-2) var(--wash-1), transparent), transparent 68%), radial-gradient(40rem 26rem at 100% 0%, color-mix(in srgb, var(--brand-5) var(--wash-2), transparent), transparent 64%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(var(--room-line) 1px, transparent 1px), linear-gradient(90deg, var(--room-line) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(70% 55% at 50% 72%, black 0%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(70% 55% at 50% 72%, black 0%, transparent 78%)",
        }}
      />

      <Shell className="relative">
        <Breadcrumb items={CRUMBS} />

        <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-10 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
          <div>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
            >
              <Eyebrow>The Fidar Platform</Eyebrow>
            </motion.div>

            <h1 className="mt-5 font-display type-hero">
              <span className="block">
                <SplitText text="Four platforms." trigger="mount" delay={0.2} />
              </span>
              <span className="block">
                <LineReveal text="One Fidar." trigger="mount" delay={0.46} className="brand-text" />
              </span>
            </h1>
          </div>

          <div className="lg:pb-2">
            <Reveal delay={420}>
              <p className="max-w-xl text-sm leading-relaxed text-mute lg:text-base">
                Veri5, Identi5, Quanti5 and Agenti5 each guard a different front: your
                customers, your workforce, your applications and your AI agents. Fidar runs
                all four on one cryptographic core, so identity, policy and proof are shared
                rather than stitched together.
              </p>
            </Reveal>

            <Reveal delay={520} className="mt-7">
              <div className="flex flex-wrap items-center gap-3">
                <Button href={DEMO_HREF}>Book a Demo</Button>
                <Button href="/trust-center" variant="ghost">
                  Visit the Trust Center
                </Button>
              </div>
            </Reveal>
          </div>
        </div>

        <PlaneHub className="mt-10 lg:mt-12" />
      </Shell>
    </section>
  );
}
