"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";
import DepthCard from "../motion/DepthCard";
import Reveal, { RevealGroup, RevealItem } from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

/** The three products, each its own chapter on the page. */
const CHAPTERS = [
  {
    id: "identi5",
    tag: "Human Identity",
    thread: "human",
    name: "Identi5",
    tagline: "IAM + IGA, without the passwords",
    lede: "Identi5 brings authentication, access management and identity governance into one platform — so security teams stop stitching together IAM, IGA and compliance tooling from separate vendors.",
    modules: [
      {
        num: "Module 01",
        title: "Identity & Access Management",
        body: "Give every user a single, secure way in — and remove passwords as an attack surface entirely.",
        items: [
          "Passwordless authentication",
          "Phishing-resistant MFA",
          "Single sign-on",
          "Identity provider",
          "Lifecycle & provisioning",
          "Access management",
        ],
      },
      {
        num: "Module 02",
        title: "Identity Governance",
        body: 'Move from “who has access?” to “why do they still have it?” — with governance that runs continuously, not once a year.',
        items: [
          "Access requests & approvals",
          "Entitlement management",
          "Continuous access reviews",
          "Segregation of duties",
          "Audit-ready reporting",
        ],
      },
      {
        num: "Module 03",
        title: "Privileged Access",
        note: "In our pipeline",
        body: "Just-in-time, cryptographically bound privileged sessions for the accounts that matter most — extending the same trust fabric to your highest-risk access.",
        items: [],
      },
    ],
    differenceTitle: 'From “who has access?” to “why do they have it?”',
    differenceBody:
      "Most IAM tools stop at the login. Most IGA tools review access once a quarter. Identi5 keeps authentication, governance and audit connected in real time — on the same cryptographic identity used everywhere else in the fabric.",
    points: [
      {
        title: "No shared secrets",
        body: "Passwordless by default, so there's no credential left to phish, leak, or reuse.",
      },
      {
        title: "Continuous, not periodic",
        body: "Access reviews and certifications run as a constant process, not an annual scramble.",
      },
      {
        title: "One identity core",
        body: "The same cryptographic identity that authenticates a person also governs their access — no handoff, no gap.",
      },
    ],
  },
  {
    id: "agenti5",
    tag: "Agent Identity",
    thread: "agent",
    name: "Agenti5",
    tagline: "Discover, identify, govern, audit",
    lede: "AI agents are becoming digital coworkers — calling APIs, retrieving data, invoking tools, sometimes deciding on their own. Agenti5 gives security teams the same control over agents that Identi5 gives them over people.",
    modules: [
      {
        num: "Pillar 01 · Discover",
        title: "Find every agent",
        body: "Continuously surface known, unknown and shadow agents, and what each one connects to.",
        items: [],
      },
      {
        num: "Pillar 02 · Identify",
        title: "Issue an identity",
        body: "Every agent gets a unique cryptographic identity tied to an owner, purpose and lifecycle.",
        items: [],
      },
      {
        num: "Pillar 03 · Authenticate",
        title: "Verify before trust",
        body: "Agents prove who they are, cryptographically, before touching a system, tool or dataset.",
        items: [],
      },
      {
        num: "Pillar 04 · Govern",
        title: "Enforce policy",
        body: "Least privilege, time-bound access and human approval — enforced at the moment of action.",
        items: [],
      },
      {
        num: "Pillar 05 · Audit",
        title: "Prove what happened",
        body: "A signed, tamper-resistant record of which agent did what, on whose authority, and when.",
        items: [],
      },
    ],
    differenceTitle: "Runtime policy enforcement, on every action.",
    differenceBody:
      "Identity tells you who an agent is. Runtime governance decides whether it should act right now — inspecting every request for prompt injection, jailbreak attempts, excessive agency and policy violations before it executes. Every tool call and data request can be cryptographically signed and tied back to a verified agent identity.",
    points: [
      { title: "Prompt injection", body: "Malicious instructions hidden in content an agent reads or retrieves." },
      { title: "Jailbreak attempts", body: "Efforts to talk an agent out of its intended guardrails." },
      { title: "Excessive agency", body: "An agent attempting an action beyond its authorized scope." },
      { title: "Unauthorized tool calls", body: "Calls to tools or APIs the agent was never granted access to." },
      { title: "Sensitive data access", body: "Requests that reach further into data than the task requires." },
      { title: "Shadow agents", body: "Agents operating outside any approved process or owner." },
    ],
  },
  {
    id: "authi5",
    tag: "Inside Identi5",
    thread: "human",
    name: "Authi5",
    tagline: "Phishing-resistant authentication for banking, wallets & regulated journeys",
    lede: "MFA was designed to add a step. Attackers learned to attack the step. Authi5 replaces passwords, OTPs and shared secrets with cryptographic, phishing-resistant authentication purpose-built for banks, wallets and regulated digital journeys.",
    modules: [
      { num: "Use case", title: "Digital Banking Login", body: "Authenticate customers without a password or an SMS OTP to intercept.", items: [] },
      { num: "Use case", title: "Payment Authentication", body: "Cryptographically authenticate high-risk transactions and payment journeys, not just the login.", items: [] },
      { num: "Use case", title: "3DS Authentication", body: "Modernize card-not-present checks with a low-friction, secure customer experience.", items: [] },
      { num: "Use case", title: "Digital Wallets", body: "Protect wallet access and high-value transfers against account takeover.", items: [] },
      { num: "Use case", title: "Contact Center Auth", body: "Verify callers without security questions, PINs or easily social-engineered data.", items: [] },
      { num: "Use case", title: "Cardless / PINless ATM", body: "Turn the customer's own trusted device into the cryptographic key.", items: [] },
    ],
    differenceTitle: "Authentication is not enough. You need to authenticate the transaction.",
    differenceBody:
      "A customer may be genuine. The session may be genuine. The device may be genuine. And the transaction can still be fraudulent. Authi5 evaluates all six.",
    points: [
      { title: "User", body: "Who are you?" },
      { title: "Device", body: "What trusted device?" },
      { title: "Cryptography", body: "Can you prove control?" },
      { title: "Context", body: "Is this expected?" },
      { title: "Transaction", body: "What are you approving?" },
      { title: "Decision", body: "Should this proceed?" },
    ],
  },
] as const;

const THREAD: Record<string, string> = {
  human: "var(--human)",
  agent: "var(--agent)",
};

/**
 * One product chapter — Identi5, Agenti5 or Authi5.
 *
 * Each chapter is a deep-link target (`#identi5`) because the nav still offers
 * the three products as separate destinations; folding them into one page kept
 * the client's structure without three thin routes.
 *
 * The chapter announces itself with its own name set oversized behind the
 * modules and drifting against them — three chapters on one route need a hard
 * visual break between them, and a heading alone was not providing one.
 *
 * `scroll-mt` accounts for the fixed bar, so landing on a hash does not park
 * the chapter heading underneath it.
 */
function Chapter({ chapter, index }: { chapter: (typeof CHAPTERS)[number]; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();
  const accent = THREAD[chapter.thread] ?? THREAD.human;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start center"],
  });
  // the chapter's own thread draws itself down the left rule as it enters
  const railScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // the ghost wordmark runs the full length of the chapter, so it needs its
  // own progress rather than the entrance range the rail uses
  const { scrollYProgress: full } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const ghostX = useTransform(full, [0, 1], ["8%", "-8%"]);
  const ghostY = useTransform(full, [0, 1], [40, -40]);

  const wash = `radial-gradient(40rem 26rem at ${
    index % 2 === 0 ? "88%" : "12%"
  } 0%, color-mix(in srgb, ${accent} 9%, transparent), transparent 65%)`;

  return (
    <section
      ref={ref}
      id={chapter.id}
      // `overflow-clip`, never `overflow-hidden`: the ghost wordmark below is
      // wider than the section and has to be clipped, but `hidden` would make
      // this section a scrollport and the sticky chapter column would stop
      // sticking. `clip` clips without creating one.
      className="relative scroll-mt-24 overflow-clip border-b border-line py-20 lg:py-28"
    >
      {/* the chapter's name, oversized and inert behind everything */}
      <motion.span
        aria-hidden
        style={reduced ? undefined : { x: ghostX, y: ghostY }}
        className="pointer-events-none absolute -bottom-6 left-0 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.06em] text-ink/[0.035] lg:text-[16vw]"
      >
        {chapter.name}
      </motion.span>

      {/* a wash in the chapter's own thread colour, so the three chapters are
          distinguishable at a glance while scrolling past */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: wash }}
      />

      <Shell className="relative">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* ---- the chapter's identity ---- */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-start gap-5">
              {/* the product's own thread, drawing down the rule as the
                  chapter comes into view */}
              <div aria-hidden className="relative mt-2 hidden h-24 w-px bg-line lg:block">
                <motion.span
                  style={{
                    scaleY: pinned ? railScale : 1,
                    background: `linear-gradient(180deg, ${accent}, transparent)`,
                  }}
                  className="absolute inset-0 block origin-top"
                />
              </div>

              <div>
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: accent }}
                >
                  {chapter.tag}
                </span>
                <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-bold leading-none tracking-[-0.04em]">
                  <SplitText text={chapter.name} />
                </h2>
                <p className="mt-4 max-w-md text-sm text-mute lg:text-base">{chapter.tagline}</p>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-mute">{chapter.lede}</p>
                <div className="mt-7">
                  <ArrowLink href="/book-a-demo">Book a demo of {chapter.name}</ArrowLink>
                </div>
              </div>
            </div>
          </div>

          {/* ---- what it does ---- */}
          <div>
            <RevealGroup className="grid gap-3 sm:grid-cols-2">
              {chapter.modules.map((m) => (
                <RevealItem key={m.title}>
                  <DepthCard
                    glow={accent}
                    intensity={5}
                    lift={12}
                    className="h-full rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2"
                  >
                    <div data-depth className="relative flex h-full flex-col">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                          {m.num}
                        </span>
                        {"note" in m && m.note && (
                          <span
                            className="rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em]"
                            style={{ borderColor: accent, color: accent }}
                          >
                            {m.note}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 font-display text-lg leading-snug tracking-[-0.02em]">
                        {m.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-mute">{m.body}</p>
                      {m.items.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-line pt-4">
                          {m.items.map((it) => (
                            <li key={it} className="flex gap-2.5 text-[13px] text-mute">
                              <span
                                aria-hidden
                                className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full"
                                style={{ background: accent }}
                              />
                              {it}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </DepthCard>
                </RevealItem>
              ))}
            </RevealGroup>

            {/* ---- the argument ---- */}
            <Reveal className="mt-10">
              <DepthCard
                glow={accent}
                intensity={3}
                lift={8}
                className="rounded-2xl border border-line bg-canvas/80 p-7 backdrop-blur-sm lg:p-8"
              >
                <div data-depth>
                  <Eyebrow>{index === 1 ? "What it stops" : "The difference"}</Eyebrow>
                  <h3 className="mt-5 font-display text-xl leading-snug tracking-[-0.025em] lg:text-2xl">
                    {chapter.differenceTitle}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-mute">
                    {chapter.differenceBody}
                  </p>

                  <ul className="mt-7 grid gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-2">
                    {chapter.points.map((p) => (
                      <li key={p.title} className="group/point">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden
                            className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover/point:scale-150"
                            style={{ background: accent }}
                          />
                          <h4 className="font-display text-[15px] font-bold tracking-[-0.015em]">
                            {p.title}
                          </h4>
                        </div>
                        <p className="mt-1.5 pl-4 text-[13px] leading-relaxed text-mute">
                          {p.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </DepthCard>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}

export default function Chapters() {
  return (
    <>
      {CHAPTERS.map((c, i) => (
        <Chapter key={c.id} chapter={c} index={i} />
      ))}
    </>
  );
}
