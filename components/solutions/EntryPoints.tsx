"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { AUDIENCES, PRODUCTS } from "@/lib/site";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "By use case",
  headline: "Start where the risk is.",
  lead: "Each entry point solves one problem well — and every one of them lands on the same identity, policy and proof layer, so the second problem never needs a second stack.",
} as const;

const USE_CASES = [
  {
    product: "Veri5",
    title: "Account takeover prevention",
    body: "Establish high-assurance customer trust beyond passwords and OTPs.",
  },
  {
    product: "Veri5",
    title: "Digital banking authentication",
    body: "Passwordless, device-bound authentication across login, payments and high-risk requests.",
  },
  {
    product: "Identi5",
    title: "Identity governance",
    body: "Control workforce lifecycle, entitlements, access reviews and compliance.",
  },
  {
    product: "Identi5",
    title: "Legacy application Zero Trust",
    body: "Put old applications behind strong identity, device and policy controls without rewriting them.",
  },
  {
    product: "Quanti5",
    title: "Post-quantum readiness",
    body: "Inventory every algorithm, certificate and key, rank quantum exposure, and enforce the move to post-quantum cryptography.",
  },
  {
    product: "Agenti5",
    title: "Shadow AI discovery",
    body: "Find unknown AI agents, services and tool connections before they become ungoverned risk.",
  },
  {
    product: "Agenti5",
    title: "AI action governance",
    body: "Control agent authority, tool calls, data access, approval and consequential actions at runtime.",
  },
] as const;

const RAMP = ["var(--brand-1)", "var(--brand-3)", "var(--brand-5)"] as const;

// column centres on a 300-wide box, so the threads meet the core under each card
const THREADS = [50, 150, 250];

export default function EntryPoints() {
  const reduced = useReducedMotion();

  return (
    <section id="use-cases" className="relative scroll-mt-20 overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <Reveal className="max-w-3xl">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display type-head">
            <SplitText text={HEAD.headline} />
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">{HEAD.lead}</p>
        </Reveal>

        <div className="mt-12 grid gap-3 lg:grid-cols-3 lg:gap-4" style={{ perspective: "1400px" }}>
          {AUDIENCES.map((audience, ai) => {
            const products = PRODUCTS.filter((p) => p.audience === audience);
            const cases = USE_CASES.filter((u) => products.some((p) => p.label === u.product));

            return (
              <motion.div
                key={audience}
                initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: ai * 0.09, ease: EASE }}
                style={{ transformStyle: "preserve-3d" }}
              >
                <DepthCard
                  glow={RAMP[ai]}
                  intensity={4}
                  lift={12}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 transition-colors duration-500 hover:border-line-2"
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-px"
                    style={{ background: `linear-gradient(90deg, transparent, ${RAMP[ai]}, transparent)` }}
                  />

                  <div data-depth className="relative border-b border-line p-6 lg:p-7">
                    <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                      <span>{audience}</span>
                      <span>{String(ai + 1).padStart(2, "0")}</span>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-x-7 gap-y-4">
                      {products.map((p) => (
                        <Link key={p.label} href={p.href} className="group/p block">
                          <span
                            className="block font-display text-[1.9rem] font-extrabold leading-none tracking-[-0.05em] transition-opacity duration-300 group-hover/p:opacity-80"
                            style={{ color: RAMP[ai] }}
                          >
                            {p.label}
                          </span>
                          <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                            {p.plane}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <ul className="relative flex-1 divide-y divide-line">
                    {cases.map((u) => {
                      const product = products.find((p) => p.label === u.product)!;
                      return (
                        <li key={u.title}>
                          <Link
                            href={product.href}
                            className="group/row flex items-start gap-4 px-6 py-5 transition-colors duration-300 hover:bg-panel lg:px-7"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-base font-bold capitalize tracking-[-0.02em] text-ink">
                                {u.title}
                              </span>
                              <span className="mt-1.5 block text-sm leading-relaxed text-mute">{u.body}</span>
                              <span className="mt-3 block font-mono text-[10px] uppercase tracking-[0.18em] text-faint transition-colors duration-300 group-hover/row:text-ink">
                                Explore {u.product}
                              </span>
                            </span>
                            <span
                              aria-hidden
                              className="mt-0.5 text-faint transition-[transform,color] duration-300 group-hover/row:translate-x-1 group-hover/row:text-ink"
                            >
                              →
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </DepthCard>
              </motion.div>
            );
          })}
        </div>

        {/* three entry points, drawn down into the one core they share */}
        {/* observed on the wrapper: a fully clipped target never intersects */}
        <motion.div
          aria-hidden
          initial={reduced ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.8 }}
          className="relative mt-2 hidden lg:block"
        >
          <motion.svg
            variants={{
              hidden: { clipPath: "inset(0 0 100% 0)" },
              show: { clipPath: "inset(0 0 0% 0)", transition: { duration: 1.1, delay: 0.15, ease: EASE } },
            }}
            viewBox="0 0 300 64"
            preserveAspectRatio="none"
            className="h-16 w-full"
            fill="none"
          >
            {THREADS.map((x, i) => (
              <path
                key={x}
                d={`M ${x} 0 C ${x} 40, 150 24, 150 64`}
                stroke={RAMP[i]}
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </motion.svg>
        </motion.div>

        <Reveal delay={300} className="mt-6 flex justify-center lg:mt-0">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full border border-line-2 bg-canvas-2 px-5 py-3">
            <span className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: "var(--brand-gradient)" }} />
              One cryptographic core
            </span>
            <ArrowLink href="/platform">See how the proof layer works</ArrowLink>
          </div>
        </Reveal>
      </Shell>
    </section>
  );
}
