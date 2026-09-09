"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import Aurora from "../motion/Aurora";
import { Shell } from "../ui";

/**
 * Each tab is one of the client's original pages. `columns` names the two
 * detail lists an entry carries, which differ per tab — industries list
 * drivers and fit, use cases list module and audience, roles list one set of
 * outcomes.
 */
/**
 * Exported, unlike every other block of copy on the site, because the lens
 * stage above this browser is built from the same three tabs — it is the
 * table of contents for what follows. One declaration, in the component the
 * table actually belongs to.
 */
export const TABS = [
  {
    key: "industry",
    label: "By Industry",
    columns: ["Regulatory & Market Drivers", "Fidar Fit"],
    entries: [
      {
        id: "banking",
        num: "01",
        title: "Banking & Financial Services",
        body: "Secure customer authentication, workforce identity and emerging AI agents across the bank — where fraud losses and regulatory scrutiny are both highest.",
        a: [
          "DORA, PSD2/SCA, PCI DSS, FFIEC guidance",
          "Real-time payments increasing fraud exposure",
          "AI agents entering underwriting and servicing",
        ],
        b: [
          "Authi5 for login, payments and 3DS",
          "Identi5 for workforce IAM and IGA",
          "Agenti5 for AI-driven fraud and servicing agents",
        ],
      },
      {
        id: "insurance",
        num: "02",
        title: "Insurance",
        body: "Govern workforce identities, third-party access and AI-driven underwriting and claims workflows.",
        a: [
          "Growing use of AI in claims triage and underwriting",
          "High volume of third-party and broker access",
          "Sensitive personal and health data exposure",
        ],
        b: [
          "Identi5 for partner and broker access governance",
          "Agenti5 for claims and underwriting agents",
          "Continuous access certification for sensitive data",
        ],
      },
      {
        id: "healthcare",
        num: "03",
        title: "Healthcare & Life Sciences",
        body: "Protect sensitive access while enabling secure collaboration across employees, partners, applications and AI systems.",
        a: [
          "HIPAA and regional patient-data regulations",
          "Clinical AI agents accessing patient records",
          "Large, fast-changing workforce and contractor base",
        ],
        b: [
          "Identi5 for clinician and staff lifecycle management",
          "Agenti5 for clinical AI agent governance",
          "Segregation of duties across care teams",
        ],
      },
      {
        id: "government",
        num: "04",
        title: "Government & Public Sector",
        body: "Protect citizen-facing services and govern workforce and AI identities in highly regulated, high-scrutiny environments.",
        a: [
          "FedRAMP, CMMC and national identity mandates",
          "Post-quantum cryptography requirements arriving early",
          "Citizen services demanding phishing-resistant auth",
        ],
        b: [
          "Authi5 for citizen-facing authentication",
          "Identi5 for workforce IGA and compliance reporting",
          "Algorithm-agile core built for PQC migration",
        ],
      },
      {
        id: "infrastructure",
        num: "05",
        title: "Critical Infrastructure & Energy",
        body: "Establish strong identity and governance across privileged users, machines, workloads and autonomous systems.",
        a: [
          "Long-lived systems with decades-long lifecycles",
          "Harvest-now-decrypt-later risk on sensitive data",
          "OT/IT convergence expanding the identity surface",
        ],
        b: [
          "Identi5 for privileged workforce access",
          "Agenti5 for autonomous monitoring and control agents",
          "Cryptographic identity built to outlast today's standards",
        ],
      },
      {
        id: "enterprise",
        num: "06",
        title: "Enterprise & Technology",
        body: "Secure developers, workforce identities, workloads, APIs and autonomous AI agents shipped into production.",
        a: [
          "Agentic AI shipping into production faster than governance",
          "Sprawling SaaS and API access across teams",
          "Developer and platform-engineering identity at scale",
        ],
        b: [
          "Identi5 for workforce and developer IAM",
          "Agenti5 for agent identity and runtime policy",
          "One audit trail across humans, workloads and agents",
        ],
      },
    ],
  },
  {
    key: "use-case",
    label: "By Use Case",
    columns: ["Fidar Module", "Best For"],
    entries: [
      {
        id: "passwordless",
        num: "01",
        title: "Passwordless & Phishing-Resistant Authentication",
        body: "Replace passwords, OTPs and vulnerable MFA with cryptographic authentication that can't be phished.",
        a: ["Identi5 / Authi5"],
        b: ["Banks, wallets, fintech, regulated digital services"],
      },
      {
        id: "pqc",
        num: "02",
        title: "Post-Quantum Migration & Crypto-Agility",
        body: "Move to next-generation cryptographic standards without re-architecting your identity stack.",
        a: ["Platform Core"],
        b: ["Government, critical infrastructure, long-lived systems"],
      },
      {
        id: "governance",
        num: "03",
        title: "Identity Governance & Compliance Automation",
        body: "Automate access requests, approvals, reviews, certifications and lifecycle controls.",
        a: ["Identi5"],
        b: ["Any regulated enterprise with audit obligations"],
      },
      {
        id: "agent-security",
        num: "04",
        title: "Securing AI Agents & Non-Human Identity",
        body: "Discover shadow AI, issue cryptographic agent identity, and close the non-human identity gap.",
        a: ["Agenti5"],
        b: ["Enterprises deploying copilots, workflow agents, or autonomous tools"],
      },
      {
        id: "tool-calls",
        num: "05",
        title: "Agentic Action & Tool-Call Governance",
        body: "Evaluate and enforce policy at the exact moment an agent takes action — not after the fact.",
        a: ["Agenti5"],
        b: ["AI/platform teams shipping agents into production"],
      },
      {
        id: "audit",
        num: "06",
        title: "Access Reviews & Audit Readiness",
        body: "One attributable audit trail across human access and agent activity, ready for your next audit.",
        a: ["Identi5 + Agenti5"],
        b: ["Compliance, risk and audit teams"],
      },
    ],
  },
  {
    key: "role",
    label: "By Role",
    columns: ["What Fidar Gives You", ""],
    entries: [
      {
        id: "ciso",
        num: "01",
        title: "CISO",
        body: "Know what can act in your environment. Control what it can do.",
        a: [
          "One policy set spanning human and agent identity",
          "Board-ready, attributable audit evidence",
          "Reduced attack surface from phishable credentials",
        ],
        b: [],
      },
      {
        id: "iam",
        num: "02",
        title: "IAM / IGA Leader",
        body: "Modernize authentication and governance without adding a second silo for agent identity.",
        a: [
          "A migration path off legacy IAM/IGA tooling",
          "Continuous, automated access certification",
          "Shared architecture for human and non-human identity",
        ],
        b: [],
      },
      {
        id: "platform",
        num: "03",
        title: "AI / Platform Leader",
        body: "Ship agents with identity, authorization and audit built in — not retrofitted later.",
        a: [
          "Agent identity issued at deployment, not after an incident",
          "Runtime policy enforcement without slowing releases",
          "Clear ownership for every agent in production",
        ],
        b: [],
      },
      {
        id: "compliance",
        num: "04",
        title: "Compliance & Risk Officer",
        body: "Prove who had access, why they had it, and what they did with it.",
        a: [
          "Continuous, audit-ready evidence generation",
          "Segregation of duties enforced automatically",
          "One record spanning human and agent activity",
        ],
        b: [],
      },
      {
        id: "cio",
        num: "05",
        title: "CIO / CTO",
        body: "Consolidate identity architecture instead of stitching together point solutions.",
        a: [
          "One vendor relationship instead of two or three",
          "Lower total cost than parallel IAM + AI-governance stacks",
          "A cryptographic core built to outlast today's standards",
        ],
        b: [],
      },
      {
        id: "architect",
        num: "06",
        title: "Identity Architect",
        body: "Build on a cryptographic core designed for algorithm-agility and extensibility.",
        a: [
          "Non-forgeable identity primitives as the root of trust",
          "Standards-aligned, PQC-ready architecture",
          "Clean integration surface for existing IAM investments",
        ],
        b: [],
      },
    ],
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The three client solutions pages, folded into one filterable view.
 *
 * The tab is reflected into the URL hash so `/solutions#role` still lands
 * where the nav and the homepage promise, and so a chosen tab survives a
 * reload or a shared link. Individual entries keep their own ids as scroll
 * targets, which is what `#banking` and `#ciso` resolve against.
 *
 * Entries expand in place rather than linking away: at this depth the detail
 * *is* the page, and a third level of navigation would only bury it.
 *
 * Each row is a surface rather than a line of text — the numeral sets itself
 * behind the title, the thread rule draws across on hover, and the open row
 * lifts out of the list. A stack of twenty accordion rows needs that
 * separation or it reads as a table of contents.
 */
export default function SolutionsBrowser() {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<string | null>(TABS[0].entries[0].id);
  const reduced = useReducedMotion();

  // Read the hash once on mount: it may name a tab (#role) or an entry
  // (#ciso), and an entry has to select the tab that contains it.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;

    const byTab = TABS.findIndex((t) => t.key === hash);
    if (byTab >= 0) {
      setTab(byTab);
      setOpen(TABS[byTab].entries[0].id);
      return;
    }

    for (let i = 0; i < TABS.length; i++) {
      if (TABS[i].entries.some((e) => e.id === hash)) {
        setTab(i);
        setOpen(hash);
        // the element only exists once this tab has rendered
        requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ block: "center" });
        });
        return;
      }
    }
  }, []);

  const selectTab = (i: number) => {
    setTab(i);
    setOpen(TABS[i].entries[0].id);
    // replaceState, not a hash assignment: setting location.hash would jump
    // the scroll to the top of the section on every tab change
    window.history.replaceState(null, "", `#${TABS[i].key}`);
  };

  return (
    <section className="relative overflow-hidden border-b border-line py-16 lg:py-24">
      <Aurora intensity={0.3} />

      <Shell className="relative">
        {/* ---- the three lenses ---- */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Browse solutions by"
            className="flex w-full flex-wrap gap-1 rounded-full border border-line bg-canvas-2/60 p-1 backdrop-blur-sm sm:w-fit"
          >
            {TABS.map((t, i) => (
              <button
                key={t.key}
                role="tab"
                type="button"
                aria-selected={tab === i}
                onClick={() => selectTab(i)}
                // px-5 across three tabs overflows a 390px screen and wraps each
                // label onto two lines, so the row is tighter below sm
                className={`relative flex-1 whitespace-nowrap rounded-full px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:flex-none sm:px-5 sm:text-[11px] sm:tracking-[0.16em] ${
                  tab === i ? "text-canvas" : "text-mute hover:text-ink"
                }`}
              >
                {tab === i && (
                  // one shared layoutId slides the pill between tabs rather than
                  // cross-fading three separate backgrounds
                  <motion.span
                    layoutId="solutions-page-tab"
                    transition={{ duration: 0.4, ease: EASE }}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>

          {/* how much there is to read under the current lens */}
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-faint sm:block">
            {String(TABS[tab].entries.length).padStart(2, "0")} entries
          </span>
        </div>

        {/* ---- the entries ----
            Every tab's panel stays in the DOM and is hidden rather than
            unmounted. Rendering only the active tab put two thirds of the
            client's solutions copy out of the exported HTML entirely, so a
            crawler never saw the use cases or the roles. `hidden` keeps them
            out of the layout and out of the tab order while leaving them in
            the document. */}
        <div className="mt-10">
          {TABS.map((t, ti) => (
            <div key={t.key} role="tabpanel" aria-label={t.label} hidden={ti !== tab}>
              <motion.ul
                initial={false}
                animate={ti === tab ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="border-t border-line"
              >
                {t.entries.map((e) => {
                  const isOpen = open === e.id;
                  return (
                    <li
                      key={e.id}
                      id={e.id}
                      className={`group relative scroll-mt-28 border-b border-line transition-colors duration-500 ${
                        isOpen ? "bg-panel" : "hover:bg-panel"
                      }`}
                    >
                      {/* the thread rule, drawing across the row on hover and
                          held open while the row is */}
                      <span
                        aria-hidden
                        className={`absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isOpen ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                        }`}
                        style={{
                          background:
                            "linear-gradient(90deg, var(--human), var(--agent), transparent)",
                        }}
                      />

                      <h3>
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? null : e.id)}
                          aria-expanded={isOpen}
                          aria-controls={`panel-${e.id}`}
                          className="relative flex w-full items-baseline gap-4 px-1 py-6 text-left transition-[padding] duration-500 group-hover:px-3 lg:gap-6 lg:py-7"
                        >
                          {/* the numeral behind the row, revealed on hover */}
                          <span
                            aria-hidden
                            className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 select-none font-display text-[4.5rem] font-bold leading-none tracking-tighter text-ink/0 transition-colors duration-500 group-hover:text-ink/5 lg:block"
                          >
                            {e.num}
                          </span>

                          <span
                            className={`font-mono text-[11px] transition-colors duration-300 ${
                              isOpen ? "text-agent" : "text-faint"
                            }`}
                          >
                            {e.num}
                          </span>
                          <span
                            className={`relative flex-1 font-display text-lg leading-snug tracking-[-0.025em] transition-colors lg:text-2xl ${
                              isOpen ? "text-ink" : "text-mute group-hover:text-ink"
                            }`}
                          >
                            {e.title}
                          </span>
                          <motion.span
                            aria-hidden
                            animate={{ rotate: isOpen ? 45 : 0 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-lg leading-none transition-colors duration-300 ${
                              isOpen
                                ? "border-line-2 text-ink"
                                : "border-line text-faint group-hover:border-line-2 group-hover:text-ink"
                            }`}
                          >
                            +
                          </motion.span>
                        </button>
                      </h3>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`panel-${e.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <div className="grid gap-8 pb-9 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:pl-[3.25rem]">
                              <motion.p
                                initial={reduced ? false : { opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
                                className="max-w-lg text-sm leading-relaxed text-mute lg:text-base"
                              >
                                {e.body}
                              </motion.p>

                              <div className="grid gap-8 sm:grid-cols-2">
                                {/* the second column is empty for roles, where
                                    the client gave one list rather than two */}
                                {t.columns.map((col, ci) => {
                                  const rows = ci === 0 ? e.a : e.b;
                                  if (!col || rows.length === 0) return null;
                                  return (
                                    <div key={col}>
                                      <h4 className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                                        {col}
                                      </h4>
                                      <ul className="mt-4 space-y-2.5">
                                        {rows.map((r, ri) => (
                                          <motion.li
                                            key={r}
                                            initial={
                                              reduced ? false : { opacity: 0, x: -10 }
                                            }
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                              duration: 0.45,
                                              delay: 0.16 + ri * 0.05,
                                              ease: EASE,
                                            }}
                                            className="flex gap-2.5 text-[13px] text-mute"
                                          >
                                            <span
                                              aria-hidden
                                              className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full"
                                              style={{
                                                background:
                                                  ci === 0
                                                    ? "var(--human)"
                                                    : "var(--agent)",
                                              }}
                                            />
                                            {r}
                                          </motion.li>
                                        ))}
                                      </ul>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </motion.ul>
            </div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
