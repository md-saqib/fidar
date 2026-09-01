/**
 * /solutions — the client's three solutions pages folded into one filterable
 * view. Copy is verbatim; only the grouping changed.
 */

export const SOLUTIONS_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Solutions" }],
  eyebrow: "Solutions",
  headline: "Security for the industries, use cases and people where trust matters most.",
  sub: "Every deployment starts from the same cryptographic fabric, shaped around your industry's regulatory reality, the problem you are solving, and what you are accountable for.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

/**
 * Each tab is one of the client's original pages. `columns` names the two
 * detail lists an entry carries, which differ per tab — industries list
 * drivers and fit, use cases list module and audience, roles list one set of
 * outcomes.
 */
/**
 * Heading for the pinned lens stage that now opens the page.
 *
 * NEW COPY — not from the client's deck. The three lenses previously appeared
 * only as tab labels; giving them a stage of their own needed a title. It
 * restates what the tabs already say, but it is ours and should be signed off.
 */
export const LENS_LEAD = {
  eyebrow: "Three Lenses",
  headline: "Start from where you already stand.",
  body: "The same cryptographic fabric, entered from whichever direction your problem arrives — the industry you operate in, the outcome you are buying, or the role you are accountable for.",
} as const;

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

export const SOLUTIONS_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "Tell us your industry, your use case, or your role. We'll show you the fabric built for it.",
} as const;
