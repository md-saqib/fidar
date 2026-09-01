/**
 * The four remaining routes — why-fidar, trust-center, company and
 * book-a-demo. Copy is the client's own, verbatim.
 */

/* ------------------------------------------------------------------ */
/* /why-fidar                                                          */
/* ------------------------------------------------------------------ */

export const WHY_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Why Fidar" }],
  eyebrow: "Why Fidar",
  headline:
    "Identity vendors manage people. AI security vendors watch traffic. Fidar issues identity to both.",
  sub: "Most vendors solve one half of the problem well. Fidar was built from a single cryptographic core so the same architecture governs a person logging in and an agent calling an API.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

/**
 * Heading for the comparison stage.
 *
 * NEW COPY — not from the client's deck. The comparison was previously three
 * unlabelled columns; once it became a pinned stage it needed a title to hold.
 * Both lines only restate the framing the three columns already carry, but
 * they are ours rather than the client's and should be signed off.
 */
export const WHY_COMPARE_LEAD = {
  eyebrow: "The Category Gap",
  headline: "Two categories of tool. Neither was built for both.",
} as const;

/** Two categories of point tool, then the fabric that replaces both. */
export const COMPARE = [
  {
    cat: "Category",
    title: "Legacy identity & access tools",
    rows: [
      "Built for people logging into apps",
      "No native concept of agent identity",
      "Cryptography bolted on, not foundational",
    ],
    fidar: false,
  },
  {
    cat: "Category",
    title: "AI usage & governance tools",
    rows: [
      "Monitor prompts and traffic patterns",
      "No cryptographic root of trust for the agent",
      "Disconnected from human identity governance",
    ],
    fidar: false,
  },
  {
    cat: "Fidar",
    title: "The cryptographic trust fabric",
    rows: [
      "One architecture for human and agent identity",
      "Cryptographic identity, not just monitoring",
      "One shared, attributable audit trail",
    ],
    fidar: true,
  },
] as const;

export const REASONS = {
  eyebrow: "Six Reasons",
  headline: "Why enterprises choose the fabric over a stack of point tools.",
  items: [
    { num: "01", title: "Cryptographic by design", body: "Trust is established through cryptographic identity, not usernames or static credentials." },
    { num: "02", title: "Human + AI", body: "One architecture spanning human identity and agentic identity." },
    { num: "03", title: "Auth + Governance", body: "Don't just authenticate access — govern what happens after." },
    { num: "04", title: "Action-level accountability", body: "Every consequential action can be tied back to a verified identity." },
    { num: "05", title: "Built for regulated industries", body: "Designed where identity, security, privacy and auditability are non-negotiable." },
    { num: "06", title: "Algorithm-agile", body: "Built to evolve as cryptographic standards change, without a rebuild." },
  ],
} as const;

export const WHY_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "See the fabric handle a human login and an agent action side by side.",
} as const;

/* ------------------------------------------------------------------ */
/* /trust-center                                                       */
/* ------------------------------------------------------------------ */

export const TRUST_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Trust Center" }],
  eyebrow: "Trust Center",
  headline: "Trust should be verifiable, not just promised.",
  sub: "Security is architecture, controls and evidence — not a claim on a page. Fidar's cryptographic core is algorithm-agile, so as standards evolve, your trust fabric evolves with them.",
  ctas: [
    { label: "Talk to Our Security Team", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

export const ARCHITECTURE_BLOCK = {
  eyebrow: "Cryptographic Architecture",
  headline: "Built to outlast today's standards.",
  body: "Non-forgeable identity primitives replace usernames and shared secrets as the root of trust. The core is algorithm-agile by design — able to adopt next-generation cryptographic standards, including post-quantum algorithms, without a platform rebuild.",
  certs: [
    "Cryptographic architecture",
    "Algorithm-agile / PQC-ready",
    "Encryption & key management",
    "Data minimization by design",
    "Regulated-industry deployments",
    "Continuous audit trail",
  ],
} as const;

export const ROADMAP = {
  eyebrow: "Compliance Roadmap",
  headline: "Standards we build toward.",
  body: "Certifications currently in progress or planned. This page will be updated as each is formally completed — Fidar does not claim a certification before it's achieved.",
  items: [
    { title: "ISO 27001", body: "Information security management" },
    { title: "SOC 2", body: "Security, availability & confidentiality" },
    { title: "NIST PQC alignment", body: "Post-quantum cryptography standards" },
    { title: "PCI DSS", body: "Payment card data security" },
    { title: "PSD2 / SCA", body: "Strong customer authentication" },
    { title: "3DS 2.0", body: "Card-not-present authentication" },
  ],
} as const;

export const TRUST_CLOSING = {
  eyebrow: "Security Questions",
  headline: "Need a security questionnaire or architecture review?",
} as const;

/* ------------------------------------------------------------------ */
/* /company                                                            */
/* ------------------------------------------------------------------ */

export const COMPANY_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Company" }],
  eyebrow: "Company",
  headline: "Built for a world where machines can act.",
  sub: "Fidar was founded by fraud and security professionals who saw a fundamental shift coming: identity was no longer going to be only about people.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "Careers & Partnerships", href: "mailto:connect@fidar.ai", variant: "ghost" as const },
  ],
};

export const STORY = {
  eyebrow: "Our Story",
  headline: "Machines would act. Agents would decide. The security model needed to evolve.",
  body: "Fidar started by solving one of the hardest problems in fraud prevention: distinguishing a genuine customer from a malicious actor across digital channels. As AI agents began accessing data, calling tools and making decisions on their own, it became clear that the same discipline — cryptographic proof of identity, applied continuously — was needed for machines too. Identi5, Authi5 and Agenti5 are the result: one cryptographic trust fabric, built for both.",
  missionLabel: "Our Mission",
  mission:
    "Make every digital identity verifiable, every action governable, and every interaction trustworthy.",
} as const;

export const VALUES = {
  eyebrow: "What We Believe",
  headline: "The Fidar manifesto.",
  items: [
    { num: "01", title: "Trust should never be assumed", body: "Every identity should be known before it's trusted." },
    { num: "02", title: "Every credential should be protected", body: "Shared secrets are a liability the moment they're created." },
    { num: "03", title: "Every permission should have a purpose", body: "Access without a reason is access waiting to be misused." },
    { num: "04", title: "Every AI agent should have an identity", body: "No anonymous agents. No unowned agents." },
    { num: "05", title: "Every autonomous action should be attributable", body: "If a system acted, someone should be able to prove who authorized it." },
    { num: "06", title: "Every decision should be auditable", body: "Systems should be designed to trust — by design, not by exception." },
  ],
} as const;

export const WHERE_WE_WORK = {
  eyebrow: "Where We Work",
  headline: "Built by fraud fighters, for fraud fighters.",
} as const;

export const JOIN = [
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

export const COMPANY_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "Let's build the trust fabric for your enterprise.",
} as const;

/* ------------------------------------------------------------------ */
/* /book-a-demo                                                        */
/* ------------------------------------------------------------------ */

export const DEMO_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Book a Demo" }],
  eyebrow: "Book a Demo",
  headline: "See the trust fabric in action.",
  sub: "Tell us a little about your enterprise and we'll set up a walkthrough of Identi5, Agenti5 and Authi5 — tailored to your industry and stack.",
};

export const INTERESTS = [
  "Identi5 — Human Identity & Governance",
  "Agenti5 — Agentic Identity & Governance",
  "Authi5 — Phishing-Resistant Authentication",
  "The full trust fabric",
] as const;
