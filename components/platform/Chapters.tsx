"use client";

import { usePinnedMotion } from "@/lib/useMediaQuery";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import DepthCard from "../motion/DepthCard";
import Reveal, { RevealGroup, RevealItem } from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

/** the four planes, each its own chapter — `ramp` is its stop on the brand sweep */
const CHAPTERS = [
  {
    id: "veri5",
    tag: "Customer authentication",
    ramp: 0,
    name: "Veri5",
    tagline: "Phishing-resistant customer authentication for banking, wallets and payments.",
    lede: "Verify the real customer, the trusted device and the intended transaction before trust is granted — not a reusable secret that anyone can phish, buy or replay.",
    href: "/platform/veri5",
    modules: [
      {
        num: "Module 01",
        title: "The Triangle Of Trust",
        body: "Bind the user, the trusted device and the verified application into one authenticated interaction.",
        items: [
          "The real customer, not a correct credential",
          "A device worth trusting",
          "A verified application",
          "Continuous risk, not a one-time check",
        ],
      },
      {
        num: "Module 02",
        title: "Multi-Layered Defense",
        body: "Cryptography, device integrity and behavior read together rather than in sequence.",
        items: ["PQC-secure architecture", "Device integrity", "Behavioral intelligence", "Location & perimeter intelligence", "Transaction trust"],
      },
      {
        num: "Module 03",
        title: "Built around the banking journey",
        body: "Protection at the touchpoints that actually carry consequence, from login to payment.",
        items: ["Digital banking", "3DS 2.0 payment journeys", "Call-centre verification", "Cardless, PIN-less interactions"],
      },
    ],
    differenceTitle: "Stop account takeover at the authentication boundary.",
    differenceBody:
      "Make compromised credentials far less useful by binding trust to device, cryptography and context — so a stolen secret is no longer enough to be someone.",
    points: [
      {
        title: "Phishing-resistant by design",
        body: "There is no reusable secret left to phish, buy or replay.",
      },
      {
        title: "Post-quantum ready",
        body: "Device-bound cryptographic identity with algorithm agility built in.",
      },
      {
        title: "Assurance at the transaction",
        body: "Trust established at login can be withdrawn at the moment of the payment.",
      },
    ],
  },
  {
    id: "identi5",
    tag: "Workforce identity · Zero Trust access",
    ramp: 1,
    name: "Identi5",
    tagline: "Human identity, governance and Zero Trust access — IAM, IGA, lifecycle and access policy, enforced at the door.",
    lede: "Know who has access, why they have it, and whether they should still have it — then make every access request earn trust continuously, with identity, device posture and policy checked before any application is reached.",
    href: "/platform/identi5",
    modules: [
      {
        num: "Module 01",
        title: "Identity & access management",
        body: "One control plane for workforce identity, from the login to the leaver.",
        items: ["SSO & identity provider", "Phishing-resistant MFA", "Identity lifecycle", "Certification & revocation"],
      },
      {
        num: "Module 02",
        title: "Identity governance & administration",
        body: "From “who has access?” to “why do they have it?” — reviewed continuously rather than once a year.",
        items: ["Access requests & approvals", "Continuous reviews", "Segregation of duties"],
      },
      {
        num: "Module 03",
        title: "One operating model",
        body: "Identity that keeps its own record, so an audit has something to read rather than reconstruct.",
        items: [
          "Joiner, mover, leaver",
          "Entitlements with a reason",
          "Privileged access with an expiry",
          "Vendors and contractors",
          "Audit-ready evidence",
        ],
      },
      {
        num: "Module 04",
        title: "Zero Trust Access Gateway",
        body: "A secure reverse-proxy entry point that hides backends and evaluates identity and policy before connection.",
        items: ["Unified SSO & strong authentication", "Context-aware policy", "Session visibility & audit"],
      },
      {
        num: "Module 05",
        title: "Access without implicit trust",
        body: "From network access to application-level least privilege, decided per request.",
        items: ["Continuous device trust", "Identity, role, posture, network, location and time", "Third-party and contractor access, time-bound"],
      },
      {
        num: "Module 06",
        title: "Legacy modernization",
        body: "Put old applications behind modern trust controls without touching their code.",
        items: ["Web and SaaS", "Legacy client-server", "RDP and SSH", "OT access paths"],
      },
    ],
    differenceTitle: "From “who has access?” to “why do they have it?” — enforced at every door.",
    differenceBody:
      "Bring approvals, entitlements, certifications and continuous review into the same identity operating model — because a review that cannot take an entitlement away is a report, not a control. Then enforce it at the door: posture that fails mid-session ends the session.",
    points: [
      {
        title: "Access arrives with the role",
        body: "Provisioning driven by the role a person holds, not by a ticket someone remembered to raise.",
      },
      {
        title: "Every grant carries its reason",
        body: "The policy and the approval that produced an entitlement travel with it.",
      },
      {
        title: "Revocation that actually revokes",
        body: "Certification revalidates against role, risk, usage and ownership — and removes what fails.",
      },
      {
        title: "The backend is never exposed",
        body: "A reverse proxy answers instead, so there is no route to the application to find.",
      },
      {
        title: "Whoever is asking",
        body: "Employee, partner or contractor, evaluated against the same policy plane.",
      },
      {
        title: "Continuous posture",
        body: "Re-checked while the session runs, not only when it opens.",
      },
    ],
  },
  {
    id: "quanti5",
    tag: "Zero Trust access · Quantum-safe cryptography",
    ramp: 3,
    name: "Quanti5",
    tagline: "Zero Trust access for modern, legacy and OT applications, and every connection made quantum-safe.",
    lede: "Make every access request earn trust continuously — identity, device posture and policy checked at the door, without changing a line of application code. Then prove the cryptography underneath it will survive a quantum computer.",
    href: "/platform/quanti5",
    modules: [
      {
        num: "Module 01",
        title: "Zero Trust Access Gateway",
        body: "A secure reverse-proxy entry point that hides backends and evaluates identity and policy before connection.",
        items: ["Web and SaaS", "Legacy client-server", "RDP and SSH", "OT access paths"],
      },
      {
        num: "Module 02",
        title: "Single sign-on everywhere",
        body: "SAML, OIDC, Kerberos and credential injection: one sign-on to modern and legacy apps, RDP and SSH.",
        items: [
          "SAML and OpenID Connect",
          "Login-form and credential injection",
          "Kerberos and header trust",
          "RDP and SSH SSO",
          "Session visibility and recording",
        ],
      },
      {
        num: "Module 03",
        title: "Access without implicit trust",
        body: "From network access to application-level least privilege, decided per request.",
        items: ["Continuous device trust", "Identity, role, posture, network, location and time", "Third-party and contractor access, time-bound"],
      },
      {
        num: "Module 04",
        title: "Quantum-safe cryptography",
        body: "Discover, inventory, assess and enforce. CBOM and regulator-ready reporting.",
        items: [
          "Passive discovery and active probes",
          "Certificates, AD CS and key vaults",
          "Readiness per service",
          "Prioritised gaps and a CycloneDX CBOM",
          "Block or upgrade quantum-vulnerable services",
        ],
      },
    ],
    differenceTitle: "Every access request earns its trust, and every connection keeps it.",
    differenceBody:
      "Continuously evaluate OS, patch posture, firewall, encryption, AV and device integrity. Posture that fails mid-session ends the session — trust is a state, not a stamp collected at the door.",
    points: [
      {
        title: "The backend is never exposed",
        body: "A reverse proxy answers instead, so there is no route to the application to find.",
      },
      {
        title: "Whoever is asking",
        body: "Employee, partner or contractor, evaluated against the same policy plane.",
      },
      {
        title: "Continuous posture",
        body: "Re-checked while the session runs, not only when it opens.",
      },
      {
        title: "Quantum-safe connections",
        body: "Every session's cryptography is recorded, and vulnerable services can be blocked or upgraded.",
      },
    ],
  },
  {
    id: "agenti5",
    tag: "Agent autonomy",
    ramp: 4,
    name: "Agenti5",
    tagline: "Agentic identity, runtime governance, action proof and optimization.",
    lede: "Know which agent is acting, under whose authority, against which policy — and hold signed, attributable proof of what it actually did.",
    href: "/platform/agenti5",
    modules: [
      {
        num: "Module 01",
        title: "Five pillars",
        body: "From shadow AI to governed autonomy, in the order the problem actually arrives.",
        items: ["Discover", "Identify", "Authenticate", "Govern", "Optimize"],
      },
      {
        num: "Module 02",
        title: "At the moment of action",
        body: "Identity moves to where the consequence is — the tool call, not the login.",
        items: ["An identity for every agent", "Authority, verified before the tool call", "Policy at runtime", "Signed, attributable proof"],
      },
      {
        num: "Module 03",
        title: "Runtime governance",
        body: "Built for agent behavior, not just human behavior.",
        items: ["Injection Shield", "DLP & tokenization", "Shadow AI sensor", "Deception canaries", "Token budgets & provider optimization"],
      },
    ],
    differenceTitle: "Every consequential action deserves a proof.",
    differenceBody:
      "A signed, attributable record of identity, authority, policy, action and decision — five parts, held together, rather than a log line someone can dispute after the fact.",
    points: [
      {
        title: "An identity, not a shared key",
        body: "Each agent owned, scoped and given a lifecycle of its own.",
      },
      {
        title: "Policy at the moment of action",
        body: "Evaluated against the specific call being made, then allowed, blocked or escalated to a human.",
      },
      {
        title: "Signed, attributable proof",
        body: "The action itself brokered rather than blind, and recorded as it happens.",
      },
    ],
  },
] as const;

const rampVar = (i: number) => `var(--brand-${i + 1})`;

function Chapter({ chapter, index }: { chapter: (typeof CHAPTERS)[number]; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const pinned = usePinnedMotion();
  const reduced = useReducedMotion();
  const accent = rampVar(chapter.ramp);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start center"],
  });
  const railScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const { scrollYProgress: full } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const ghostX = useTransform(full, [0, 1], ["8%", "-8%"]);
  const ghostY = useTransform(full, [0, 1], [40, -40]);

  const wash = `radial-gradient(40rem 26rem at ${
    index % 2 === 0 ? "88%" : "12%"
  } 0%, color-mix(in srgb, ${accent} calc(var(--wash-2) * 0.8), transparent), transparent 65%)`;

  return (
    <section
      ref={ref}
      id={chapter.id}
      // overflow-clip, never overflow-hidden: hidden would make this a scrollport and break the sticky column
      className="relative scroll-mt-24 overflow-clip border-b border-line py-20 lg:py-28"
    >
      <motion.span
        aria-hidden
        style={reduced ? undefined : { x: ghostX, y: ghostY }}
        className="pointer-events-none absolute -bottom-6 left-0 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none tracking-[-0.06em] text-ink/[0.035] lg:text-[16vw]"
      >
        {chapter.name}
      </motion.span>

      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: wash }} />

      <Shell className="relative">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-start gap-5">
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
                <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: accent }}>
                  {chapter.tag}
                </span>
                <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.04em]">
                  <SplitText text={chapter.name} />
                </h2>
                <p className="mt-5 max-w-md text-sm text-mute lg:text-base">{chapter.tagline}</p>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-mute">{chapter.lede}</p>
                <div className="mt-8">
                  <ArrowLink href={chapter.href}>Explore {chapter.name}</ArrowLink>
                </div>
              </div>
            </div>
          </div>

          <div>
            {/* one full-width row per module, so any count reads as a sequence rather than a grid with a gap */}
            <RevealGroup className="grid gap-3">
              {chapter.modules.map((m) => (
                <RevealItem key={m.title}>
                  <DepthCard
                    glow={accent}
                    intensity={4}
                    lift={10}
                    className="rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2"
                  >
                    <div data-depth className="relative grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{m.num}</span>
                        <h3 className="mt-3 font-display text-lg leading-snug tracking-[-0.02em]">{m.title}</h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-mute">{m.body}</p>
                      </div>
                      {m.items.length > 0 && (
                        <ul className="space-y-2 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-7 md:pt-0">
                          {m.items.map((it) => (
                            <li key={it} className="flex gap-2.5 text-[13px] leading-relaxed text-mute">
                              <span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full" style={{ background: accent }} />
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

            <Reveal className="mt-10">
              <DepthCard glow={accent} intensity={3} lift={8} className="rounded-2xl border border-line bg-canvas/80 p-7 backdrop-blur-sm lg:p-8">
                <div data-depth>
                  <Eyebrow>The difference</Eyebrow>
                  <h3 className="mt-5 font-display text-xl leading-snug tracking-[-0.025em] lg:text-2xl">{chapter.differenceTitle}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-mute">{chapter.differenceBody}</p>

                  <ul className="mt-7 grid gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-2">
                    {chapter.points.map((p) => (
                      <li key={p.title} className="group/point">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden
                            className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover/point:scale-150"
                            style={{ background: accent }}
                          />
                          <h4 className="font-display text-[15px] font-bold tracking-[-0.015em]">{p.title}</h4>
                        </div>
                        <p className="mt-1.5 pl-4 text-[13px] leading-relaxed text-mute">{p.body}</p>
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
