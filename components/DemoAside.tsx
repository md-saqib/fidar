"use client";

import { motion, useReducedMotion } from "motion/react";
import { CONTACT_EMAIL, OFFICES } from "@/content/site";
import DepthCard from "./motion/DepthCard";
import { Eyebrow } from "./ui";

const EASE = [0.16, 1, 0.3, 1] as const;

/** What actually happens after the form is sent, so it is not a black box. */
const NEXT = [
  "We read your note and route it to the right team.",
  "A 30-minute call to understand your stack and constraints.",
  "A walkthrough shaped around your industry, not a generic deck.",
];

/**
 * The column beside the demo form.
 *
 * Three surfaces that answer the questions a form always leaves open — can I
 * just email you, where are you, and what happens after I press send. Each is
 * a depth card so the column has the same physicality as the rest of the site,
 * and they stagger in from the right so the form is read first.
 */
export default function DemoAside() {
  const reduced = useReducedMotion();

  const card = (i: number, children: React.ReactNode) => (
    <motion.div
      initial={reduced ? false : { opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.75, delay: 0.15 + i * 0.1, ease: EASE }}
    >
      {children}
    </motion.div>
  );

  return (
    <div className="space-y-4 lg:pt-2">
      {card(
        0,
        <DepthCard
          glow="var(--human)"
          intensity={4}
          lift={10}
          className="rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2 lg:p-7"
        >
          <div data-depth>
            <Eyebrow>Prefer email?</Eyebrow>
            <p className="mt-4 text-sm text-mute">
              Reach us directly at{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="group/mail relative font-medium text-human"
              >
                {CONTACT_EMAIL}
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 left-0 h-px w-0 bg-human transition-all duration-300 group-hover/mail:w-full"
                />
              </a>
            </p>
          </div>
        </DepthCard>,
      )}

      {card(
        1,
        <DepthCard
          glow="var(--agent)"
          intensity={4}
          lift={10}
          className="rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2 lg:p-7"
        >
          <div data-depth>
            <Eyebrow>Our Offices</Eyebrow>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {OFFICES.map((o) => (
                <li key={o.city} className="group/office">
                  <div className="font-display text-base font-bold tracking-[-0.02em] transition-transform duration-300 group-hover/office:translate-x-1">
                    {o.city}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    {o.region}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </DepthCard>,
      )}

      {card(
        2,
        <DepthCard
          glow="var(--verify)"
          intensity={4}
          lift={10}
          className="rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2 lg:p-7"
        >
          <div data-depth>
            <Eyebrow>What happens next</Eyebrow>

            {/* a short rail: three steps in order, so the wait after sending
                has a shape to it */}
            <ol className="relative mt-5 space-y-5 pl-6">
              <span
                aria-hidden
                className="absolute bottom-2 left-[3px] top-2 w-px"
                style={{
                  background:
                    "linear-gradient(180deg, var(--human), var(--agent))",
                }}
              />
              {NEXT.map((s, i) => (
                <motion.li
                  key={s}
                  initial={reduced ? false : { opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.12, ease: EASE }}
                  className="relative text-sm leading-relaxed text-mute"
                >
                  <span
                    aria-hidden
                    className="absolute -left-6 top-1.5 h-[7px] w-[7px] rounded-full border border-line bg-canvas-2"
                  />
                  <span className="font-mono text-[11px] text-faint">
                    0{i + 1}
                  </span>{" "}
                  {s}
                </motion.li>
              ))}
            </ol>
          </div>
        </DepthCard>,
      )}
    </div>
  );
}
