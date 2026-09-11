"use client";

import { motion, useReducedMotion } from "motion/react";
import Reveal from "../motion/Reveal";
import ScrollRail from "../motion/ScrollRail";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const HEAD = {
  eyebrow: "Standards & certifications",
  headline: "What we're built to, and what we're working toward.",
  body: "The standards the platform is designed to meet are kept apart from the certifications still under way. Fidar lists a certification only once it has been formally achieved — this page is updated as each one is.",
} as const;

const GROUPS = [
  {
    title: "Aligned by design",
    note: "Requirements the architecture is built around from the first line of code.",
    status: "Aligned",
    done: true,
    items: [
      { title: "FIDO2 / WebAuthn", body: "Phishing-resistant, device-bound authentication" },
      { title: "PSD2 & SCA", body: "Strong customer authentication for payments" },
      { title: "3DS 2.0", body: "Card-not-present payment authentication" },
      { title: "NIST", body: "Cryptographic guidance, including post-quantum standards" },
    ],
  },
  {
    title: "Certification roadmap",
    note: "Formal, independently audited certifications in progress.",
    status: "In progress",
    done: false,
    items: [
      { title: "ISO 27001", body: "Information security management" },
      { title: "SOC 2", body: "Security, availability & confidentiality" },
      { title: "PCI DSS", body: "Payment card data security" },
    ],
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

// under way, deliberately without a figure
const REACH = [0.58, 0.46, 0.34];

export default function RoadmapRail() {
  const reduced = useReducedMotion();

  return (
    <section id="standards" className="relative scroll-mt-20 overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <Reveal className="max-w-2xl">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display type-head">
            <SplitText text={HEAD.headline} />
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-mute lg:text-base">{HEAD.body}</p>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-2 lg:gap-16">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">{g.title}</h3>
                <span className="font-mono text-[10px] tabular-nums text-faint">
                  {String(g.items.length).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-2 text-sm text-mute">{g.note}</p>

              <ScrollRail className="mt-6">
                <ul className="divide-y divide-line border-t border-line pl-[var(--rail-gap)]">
                  {g.items.map((r, i) => (
                    <motion.li
                      key={r.title}
                      initial={reduced ? false : { opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ duration: 0.7, ease: EASE }}
                      className="group relative py-6"
                    >
                      <span
                        aria-hidden
                        className="absolute left-[calc(var(--rail-gap)*-1-4.5px)] top-[2.3rem] hidden h-[9px] w-[9px] rounded-full border bg-canvas transition-colors duration-500 sm:block"
                        style={{ borderColor: g.done ? "var(--verify)" : "var(--line)" }}
                      />

                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                        <h4 className="font-display text-lg font-bold tracking-[-0.025em] transition-transform duration-500 group-hover:translate-x-1 lg:text-xl">
                          {r.title}
                        </h4>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
                            g.done ? "text-verify" : "border-line text-faint"
                          }`}
                          style={g.done ? { borderColor: "color-mix(in srgb, var(--verify) 40%, transparent)" } : undefined}
                        >
                          {g.done && <span aria-hidden>✓</span>}
                          {g.status}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-mute">{r.body}</p>

                      {!g.done && (
                        <div aria-hidden className="mt-5 h-px w-full max-w-sm overflow-hidden bg-line">
                          <motion.span
                            initial={reduced ? false : { scaleX: 0 }}
                            whileInView={{ scaleX: REACH[i] ?? 0.4 }}
                            viewport={{ once: true, amount: 0.6 }}
                            transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
                            className="block h-full origin-left"
                            style={{ background: "linear-gradient(90deg, var(--human), var(--agent))" }}
                          />
                        </div>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </ScrollRail>
            </div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
