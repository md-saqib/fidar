"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { PRODUCTS } from "@/lib/site";
import Aurora from "../motion/Aurora";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "By industry",
  headline: "Designed for high-trust environments.",
  lead: "Where identity assurance, fraud, auditability and operational resilience are not negotiable — and where the regulator eventually asks for proof.",
} as const;

type Plane = (typeof PRODUCTS)[number]["label"];

const INDUSTRIES: readonly {
  id: string;
  title: string;
  body: string;
  pressures: readonly string[];
  planes: readonly Plane[];
}[] = [
  {
    id: "banking",
    title: "Banking & financial services",
    body: "Customer authentication, workforce identity, privileged access and AI governance in one architecture.",
    pressures: [
      "Real-time payments raising the cost of every fraudulent transaction",
      "Central bank, PSD2 / SCA and FIDO2 authentication mandates",
      "AI agents entering underwriting, servicing and operations",
    ],
    planes: ["Veri5", "Identi5", "Quanti5", "Agenti5"],
  },
  {
    id: "payments",
    title: "Payments & wallets",
    body: "Secure payment journeys, 3DS authentication and customer trust with less OTP friction.",
    pressures: [
      "OTP friction driving checkout abandonment",
      "3DS 2.0 and SCA on every card-not-present journey",
      "Instant settlement leaving no window to recover losses",
    ],
    planes: ["Veri5", "Agenti5"],
  },
  {
    id: "government",
    title: "Government & public sector",
    body: "High-assurance identity, access control and verifiable accountability across sensitive systems.",
    pressures: [
      "Citizen services that need phishing-resistant authentication",
      "Post-quantum requirements arriving ahead of the market",
      "Accountability for every privileged and automated action",
    ],
    planes: ["Veri5", "Identi5", "Quanti5"],
  },
  {
    id: "infrastructure",
    title: "Critical infrastructure & energy",
    body: "Zero Trust access for modern, legacy and OT environments, with identity-bound sessions.",
    pressures: [
      "Long-lived OT systems that cannot be rewritten",
      "Vendors and contractors who need time-bound remote access",
      "Harvest-now, decrypt-later risk on data that must stay secret for decades",
    ],
    planes: ["Quanti5", "Identi5", "Agenti5"],
  },
  {
    id: "healthcare",
    title: "Healthcare & life sciences",
    body: "Protect sensitive access while enabling secure collaboration across employees, partners, applications and AI systems.",
    pressures: [
      "Patient-data regulation in every region of operation",
      "Clinical AI agents reaching into patient records",
      "A large, fast-changing workforce and contractor base",
    ],
    planes: ["Identi5", "Quanti5", "Agenti5"],
  },
  {
    id: "enterprise",
    title: "Enterprise & technology",
    body: "Secure developers, workforce identities, workloads, APIs and the autonomous agents shipped into production.",
    pressures: [
      "Agentic AI shipping faster than governance can follow",
      "Sprawling SaaS and API access across teams",
      "Shadow AI services touching enterprise data",
    ],
    planes: ["Identi5", "Quanti5", "Agenti5"],
  },
];

const AUDIENCE_RAMP: Record<string, string> = {
  "Your customers": "var(--brand-1)",
  "Your workforce": "var(--brand-3)",
  "Your AI": "var(--brand-5)",
};

function Detail({ industry }: { industry: (typeof INDUSTRIES)[number] }) {
  return (
    <>
      <p className="text-sm leading-relaxed text-mute lg:text-base">{industry.body}</p>

      <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Pressures</p>
      <ul className="mt-3 space-y-2.5">
        {industry.pressures.map((p) => (
          <li key={p} className="flex gap-3 text-sm leading-relaxed text-mute">
            <span aria-hidden className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-danger" />
            {p}
          </li>
        ))}
      </ul>

      <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Where Fidar fits</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {industry.planes.map((label) => {
          const p = PRODUCTS.find((x) => x.label === label)!;
          const tint = AUDIENCE_RAMP[p.audience];
          return (
            <li key={label}>
              <Link
                href={p.href}
                className="group/chip inline-flex items-baseline gap-2 rounded-full border border-line-2 px-3.5 py-1.5 transition-colors duration-300 hover:border-ink/40"
              >
                <span className="font-display text-sm font-bold capitalize tracking-[-0.02em]" style={{ color: tint }}>
                  {p.label}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{p.plane}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function Industries() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const current = INDUSTRIES[active];

  return (
    <section id="industries" className="relative scroll-mt-20 overflow-hidden border-b border-line py-20 lg:py-28">
      <Aurora intensity={0.25} />

      <Shell className="relative">
        <Reveal className="max-w-3xl">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display type-head">
            <SplitText text={HEAD.headline} />
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">{HEAD.lead}</p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <ul className="border-t border-line">
            {INDUSTRIES.map((ind, i) => {
              const on = i === active;
              return (
                <li key={ind.id} id={ind.id} className="scroll-mt-28 border-b border-line">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActive(i);
                    }}
                    aria-pressed={on}
                    className="group relative flex w-full items-baseline gap-5 py-5 text-left lg:py-6"
                  >
                    <span
                      className="font-mono text-[11px] transition-colors duration-300"
                      style={{ color: on ? "var(--brand)" : "var(--faint)" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`flex-1 font-display text-lg tracking-[-0.025em] transition-[color,transform] duration-500 lg:text-2xl ${
                        on ? "translate-x-1 text-ink" : "text-mute group-hover:text-ink"
                      }`}
                    >
                      {ind.title}
                    </span>
                    <span
                      aria-hidden
                      className={`hidden font-mono text-[10px] uppercase tracking-[0.16em] transition-opacity duration-300 lg:block ${
                        on ? "text-faint opacity-100" : "opacity-0"
                      }`}
                    >
                      {ind.planes.length} planes
                    </span>
                    <span
                      aria-hidden
                      className={`absolute inset-x-0 -bottom-px h-px origin-left transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        on ? "scale-x-100" : "scale-x-0"
                      }`}
                      style={{ background: "var(--brand-gradient)" }}
                    />
                  </button>

                  {/* below lg the detail sits under its own row */}
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="overflow-hidden lg:hidden"
                      >
                        <div className="pb-7 pl-9">
                          <Detail industry={ind} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:block">
            <div className="relative overflow-hidden rounded-2xl border border-line bg-canvas-2 p-8 lg:p-10">
              <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--brand-gradient)" }} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  aria-live="polite"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                    Industry {String(active + 1).padStart(2, "0")} / {String(INDUSTRIES.length).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.1] tracking-[-0.035em]">
                    {current.title}
                  </h3>
                  <div className="mt-5">
                    <Detail industry={current} />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}
