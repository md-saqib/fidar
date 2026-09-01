/**
 * /platform — the client's platform.html, with identi5.html, agenti5.html and
 * authi5.html folded in as deep-linkable chapters. Copy is verbatim.
 */

export const PLATFORM_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Platform" }],
  eyebrow: "The Fidar Platform",
  headline: "One cryptographic core. Two platforms.",
  sub: "Fidar is built from a single cryptographic identity core — algorithm-agile, non-forgeable, and equally at home issuing an identity to a person or an AI agent. Identi5 and Agenti5 are two applications of that same core.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "Visit the Trust Center", href: "/trust-center", variant: "ghost" as const },
  ],
};

/** The three products, each its own chapter on the page. */
export const CHAPTERS = [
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

/** The six links of the architecture, in the platform page's own wording. */
export const ARCHITECTURE = {
  eyebrow: "The Architecture",
  headline: "From identity to action, in six links.",
  body: "Every interaction on Fidar — human or agent — passes through the same chain, so nothing acts without being identified, verified and, ultimately, provable.",
  steps: [
    { num: "01", title: "Identity", sub: "Human, machine or agent", body: "Every actor starts with a cryptographic identity — not a username." },
    { num: "02", title: "Trust", sub: "Device & credential trust", body: "Attestation confirms the identity is genuine, not just claimed." },
    { num: "03", title: "Auth", sub: "Passwordless / agent auth", body: "Phishing-resistant for people, cryptographic for agents." },
    { num: "04", title: "Policy", sub: "Least privilege, context", body: "Access and action are scoped to exactly what's needed, now." },
    { num: "05", title: "Action", sub: "Login, transaction, tool call", body: "The actual event — signed at the moment it happens." },
    { num: "06", title: "Audit", sub: "Immutable evidence", body: "A record that's attributable, forensic and compliance-ready." },
  ],
} as const;

export const CORE = {
  eyebrow: "The Core",
  headline: "Algorithm-agile by design.",
  body: "Cryptographic standards evolve. Fidar's core was built to evolve with them — so as post-quantum and next-generation algorithms mature, your trust fabric updates rather than requiring a rebuild.",
  cards: [
    {
      title: "Cryptographic identity",
      body: "Non-forgeable identity primitives replace usernames, static credentials and shared secrets as the root of trust.",
    },
    {
      title: "Algorithm agility",
      body: "Swap or add cryptographic algorithms as standards evolve, without re-architecting the platform.",
    },
    {
      title: "One shared fabric",
      body: "Human and agent identity run on the same core — one audit trail, one policy language, one place to look.",
    },
  ],
} as const;

export const PLATFORM_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "See the fabric connect a login and an agent action in the same trace.",
} as const;
