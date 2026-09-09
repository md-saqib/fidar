"use client";

import { motion, useReducedMotion } from "motion/react";
import DepthCard from "../motion/DepthCard";
import { ArrowLink, Shell } from "../ui";

const JOIN = [
  {
    title: "Careers",
    body: "We're building the identity layer for the agentic enterprise, with teams across cryptography, identity engineering, fraud research and product design.",
    cta: { label: "View open roles", href: "mailto:connect@fidar.ai" },
  },
  {
    title: "Partners",
    body: "We work with system integrators, banking infrastructure providers and identity consultancies to bring the trust fabric to their clients.",
    cta: { label: "Become a partner", href: "mailto:connect@fidar.ai" },
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Careers and partners.
 *
 * Two panels that fill with the thread wash from the bottom edge on hover —
 * the same gesture the ghost button uses, scaled up to a whole surface. These
 * are the page's two outbound doors, so they behave like controls rather than
 * like the informational cards above them.
 */
export default function Join() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <div
          className="grid gap-4 lg:grid-cols-2"
          style={{ perspective: "1400px" }}
        >
          {JOIN.map((j, i) => (
            <motion.div
              key={j.title}
              initial={reduced ? false : { opacity: 0, y: 40, rotateX: -10 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: i * 0.1, ease: EASE }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <DepthCard
                glow={i === 0 ? "var(--human)" : "var(--agent)"}
                intensity={5}
                lift={16}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 p-7 transition-colors duration-500 hover:border-line-2 lg:p-9"
              >
                {/* the wash sweeps up from the bottom edge, exactly as on the
                    ghost button */}
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                  style={{
                    background:
                      "linear-gradient(0deg, var(--human-soft), transparent)",
                  }}
                />

                <div data-depth className="relative flex h-full flex-col">
                  <h2 className="font-display text-xl font-bold tracking-[-0.025em] lg:text-2xl">
                    {j.title}
                  </h2>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-mute">
                    {j.body}
                  </p>
                  <div className="mt-auto pt-8">
                    <ArrowLink href={j.cta.href}>{j.cta.label}</ArrowLink>
                  </div>
                </div>
              </DepthCard>
            </motion.div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
