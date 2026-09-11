"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { ArrowLink, Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "Banking & payments",
  headline: "Four banking journeys, rebuilt on proof.",
  lead: "Passwords and OTPs give way to device-bound passkeys. Every login, payment and beneficiary change is cryptographically tied to the customer's device — continuous, silent re-authentication with no phishable secrets.",
} as const;

const STANDARDS = ["PSD2", "SCA", "FIDO2", "NIST", "3DS 2.0"] as const;

const JOURNEYS = [
  {
    id: "digital-banking",
    tab: "Mobile & internet banking",
    title: "Phishing-resistant MFA",
    tagline: "Securing every banking login and transaction.",
    replaces: ["Passwords", "SMS OTPs"],
    with: "Device-bound passkeys",
    problem:
      "SMS OTPs are bypassed in under 60 seconds — through SIM swaps, deepfakes and social engineering. Every login and high-risk transaction is exposed. Fraud grows, and so does friction.",
    answer:
      "Device-bound passkeys replace passwords and OTPs entirely. FIDO2/WebAuthn, post-quantum signatures and behavioural AI deliver continuous, silent re-authentication — no interruptions, no phishable secrets.",
    capabilities: [
      {
        title: "Hardware-bound authentication",
        body: "Every session is cryptographically tied to the customer's device. Logins, payments and beneficiary changes are protected without OTPs or passwords.",
      },
      {
        title: "Behavioural AI — silent re-authentication",
        body: "Keystroke dynamics, touch patterns and navigation behaviour continuously verify the real user, defeating session hijack and deepfake attacks in real time.",
      },
      {
        title: "Post-quantum cryptography",
        body: "Device-bound identities use PQC signatures, so stolen credentials become mathematically worthless — and stay that way as quantum threats to RSA and ECC arrive.",
      },
      {
        title: "Built-in compliance",
        body: "Designed around central bank, PSD2, SCA and FIDO2 requirements — one integration covers every high-risk transaction.",
      },
    ],
    outcomes: ["Breach-resilient", "Passwordless", "No ATO"],
  },
  {
    id: "payments",
    tab: "Payments & e-commerce",
    title: "3DS 2.0 authentication",
    tagline: "Eliminate OTPs, reduce abandonment, increase revenue.",
    replaces: ["OTP step-up"],
    with: "Biometric device confirmation",
    problem:
      "OTP friction at checkout drives up to 30% cart abandonment, and SMS codes are intercepted in seconds — a revenue killer and a security liability at once. With instant settlement, every fraudulent transaction is an unrecoverable loss.",
    answer:
      "A sub-second biometric confirmation on the customer's device replaces OTP step-up. Fingerprint or face — no SMS, no codes, no waiting — with 3DS 2.0 risk signals enriched by device intelligence.",
    capabilities: [
      {
        title: "Biometric step-up, not OTP",
        body: "The cardholder confirms with a biometric tap on their registered device. The proof is generated on-device — nothing to intercept, no channel to SIM-swap.",
      },
      {
        title: "3DS 2.0 risk enrichment",
        body: "Device fingerprint, behavioural biometrics and location intelligence enrich risk signals — frictionless approval for low-risk payments, step-up only when needed.",
      },
      {
        title: "PSD2, SCA & 3DS 2.0 aligned",
        body: "Strong customer authentication without added checkout steps or custom compliance integrations.",
      },
      {
        title: "Lower abandonment",
        body: "Removing OTP friction lifts authorisation rates, transaction volumes and customer satisfaction — measurable within weeks of deployment.",
      },
    ],
    outcomes: ["Higher conversion", "< 5 sec auth", "SCA"],
  },
  {
    id: "atm",
    tab: "ATM & CCDM",
    title: "Cardless, PIN-less ATM & CCDM",
    tagline: "The mobile phone as the secure key.",
    replaces: ["Cards", "PINs"],
    with: "A signed, time-limited token",
    problem:
      "Physical cards and PINs remain banking's biggest vulnerability. Skimming, shoulder-surfing and lost cards cost billions every year — while ATM and CCDM technology lags far behind mobile-first expectations.",
    answer:
      "The customer's smartphone becomes a hardware-secure ATM key. A signed withdrawal request, started by QR or NFC, is authenticated by on-device biometrics. Cash is dispensed only after device-bound authentication is verified.",
    capabilities: [
      {
        title: "QR & NFC-initiated withdrawal",
        body: "The customer starts a withdrawal in the banking app. A signed, time-limited token is presented to the ATM by QR or NFC tap — no card, no PIN.",
      },
      {
        title: "Biometric device confirmation",
        body: "Fingerprint or face verification on the phone proves both possession and presence before the token is sent, defeating relay attacks and impersonation.",
      },
      {
        title: "No skimming surface",
        body: "Nothing is inserted and nothing is typed. Counterfeit cards, shoulder-surfing and cloning have nothing to work with.",
      },
      {
        title: "CCDM & branch integration",
        body: "The same token works across cash deposit machines and in-branch kiosks — one cardless experience across the physical network.",
      },
    ],
    outcomes: ["Zero skimming", "< 5 sec to auth", "NFC / QR"],
  },
  {
    id: "contact-center",
    tab: "Sales & contact center",
    title: "Agent authentication",
    tagline: "Instant access, zero friction, full auditability.",
    replaces: ["Security questions", "ID recitation"],
    with: "Cryptographic push approval",
    problem:
      "Agents verify callers with ID numbers, PINs and security questions — all easily harvested through social engineering. On outbound calls, customers can't tell the call is genuine, yet are still asked to answer security questions.",
    answer:
      "Customers authenticate with a cryptographic signature — initiated by the agent, approved in the banking app. Inbound, it confirms the caller. Outbound, it proves the call is legitimate before anything is exchanged.",
    capabilities: [
      {
        title: "Caller authentication via the app",
        body: "The agent sends a push to the customer's banking app and the customer approves with biometrics. Identity is confirmed in seconds, with nothing to socially engineer.",
      },
      {
        title: "Outbound, agent-initiated verification",
        body: "On outbound calls the customer approves in-app first, confirming the bank is really calling. The social engineering window closes.",
      },
      {
        title: "Full cryptographic audit trail",
        body: "Every customer interaction and agent access event is signed and timestamped — an immutable, non-repudiable record for regulators without manual logging.",
      },
      {
        title: "No misrepresentation",
        body: "Behavioural biometrics and device binding keep the authenticated person the same person for the whole call. Session hijack and hand-off fraud are designed out.",
      },
    ],
    outcomes: ["No PII required", "< 5 sec auth", "No impersonation"],
  },
] as const;

export default function BankingJourneys() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const j = JOURNEYS[active];

  // a deep link like /solutions#atm opens on that journey
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const i = JOURNEYS.findIndex((x) => x.id === hash);
    if (i >= 0) setActive(i);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + JOURNEYS.length) % JOURNEYS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="banking" className="relative scroll-mt-20 overflow-hidden border-b border-line bg-canvas-2 py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(48rem 28rem at 100% 0%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 66%)",
        }}
      />

      <Shell className="relative">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <Reveal className="max-w-3xl">
            <Eyebrow>{HEAD.eyebrow}</Eyebrow>
            <h2 className="mt-5 font-display type-head">
              <SplitText text={HEAD.headline} />
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">{HEAD.lead}</p>
          </Reveal>
          <Reveal delay={150}>
            <ArrowLink href="/platform/veri5">Powered by Veri5</ArrowLink>
          </Reveal>
        </div>

        {/* ---- the four journeys ---- */}
        <div className="-mx-6 mt-12 overflow-x-auto px-6 [scrollbar-width:none] lg:mx-0 lg:px-0">
          <div
            role="tablist"
            aria-label="Banking journeys"
            onKeyDown={onKey}
            className="flex min-w-max gap-1 border-b border-line lg:grid lg:min-w-0 lg:grid-cols-4"
          >
            {JOURNEYS.map((x, i) => {
              const on = i === active;
              return (
                <button
                  key={x.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`journey-tab-${x.id}`}
                  aria-selected={on}
                  aria-controls={`journey-panel-${x.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  className="group relative flex items-baseline gap-3 px-4 pb-4 pt-2 text-left lg:px-1"
                >
                  <span
                    className="font-mono text-[11px] transition-colors duration-300"
                    style={{ color: on ? "var(--brand)" : "var(--faint)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`whitespace-nowrap font-display text-[15px] tracking-[-0.02em] transition-colors duration-300 lg:text-base ${
                      on ? "text-ink" : "text-mute group-hover:text-ink"
                    }`}
                  >
                    {x.tab}
                  </span>
                  {on && (
                    <motion.span
                      layoutId="journey-underline"
                      transition={{ duration: 0.45, ease: EASE }}
                      className="absolute inset-x-0 -bottom-px h-[2px] rounded-full"
                      style={{ background: "var(--brand-gradient)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative mt-10 lg:mt-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={j.id}
              role="tabpanel"
              id={`journey-panel-${j.id}`}
              aria-labelledby={`journey-tab-${j.id}`}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                  Use case {String(active + 1).padStart(2, "0")} · {j.tab}
                </p>
                <h3 className="mt-4 font-display type-head">
                  <span className="brand-text -mx-[0.06em] px-[0.06em]">{j.title}</span>
                  <span className="mt-1 block text-ink">{j.tagline}</span>
                </h3>

                <Replaces from={j.replaces} to={j.with} reduced={Boolean(reduced)} />

                <div className="mt-8">
                  <div className="rounded-2xl border border-line bg-canvas p-5 lg:p-6">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-danger" />
                      The problem
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-mute lg:text-[15px]">{j.problem}</p>
                  </div>

                  <div aria-hidden className="ml-7 h-6 w-px" style={{ background: "linear-gradient(180deg, var(--danger), var(--brand-2))" }} />

                  <div className="brand-edge rounded-2xl bg-canvas-2 p-5 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.45)] lg:p-6">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink">
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--brand-gradient)" }} />
                      The Fidar answer
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-ink lg:text-[15px]">{j.answer}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">What it does</p>
                <ol className="mt-4 divide-y divide-line border-y border-line">
                  {j.capabilities.map((c, i) => (
                    <motion.li
                      key={c.title}
                      initial={reduced ? false : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 + i * 0.07, ease: EASE }}
                      className="flex gap-4 py-5"
                    >
                      <span className="mt-0.5 font-mono text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="block font-display text-base font-bold capitalize tracking-[-0.02em]">{c.title}</span>
                        <span className="mt-1.5 block text-sm leading-relaxed text-mute">{c.body}</span>
                      </span>
                    </motion.li>
                  ))}
                </ol>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Outcomes">
                  {j.outcomes.map((o) => (
                    <li
                      key={o}
                      className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-verify"
                      style={{ borderColor: "color-mix(in srgb, var(--verify) 40%, transparent)" }}
                    >
                      <span aria-hidden>✓</span>
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Compliance standards</span>
          <ul className="flex flex-wrap gap-2">
            {STANDARDS.map((s) => (
              <li key={s} className="rounded-full border border-line-2 px-3 py-1 font-mono text-[11px] tracking-[0.08em] text-mute">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </Shell>
    </section>
  );
}

/** the legacy factors struck out, and what takes their place */
function Replaces({ from, to, reduced }: { from: readonly string[]; to: string; reduced: boolean }) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-2">
      <span className="sr-only">Replaces {from.join(" and ")} with {to}.</span>
      {from.map((f, i) => (
        <span
          key={f}
          aria-hidden
          className="relative inline-flex rounded-full border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-faint"
        >
          {f}
          <motion.span
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.12, ease: EASE }}
            className="absolute inset-x-2 top-1/2 h-px origin-left bg-danger"
          />
        </span>
      ))}
      <span aria-hidden className="px-1 text-faint">→</span>
      <motion.span
        aria-hidden
        initial={reduced ? false : { opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.45 + from.length * 0.12, ease: EASE }}
        className="brand-edge inline-flex rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
      >
        {to}
      </motion.span>
    </div>
  );
}
