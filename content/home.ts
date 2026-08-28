/**
 * Homepage copy — the client's own wording from ai-generated/, kept verbatim.
 * Structure is reshaped for the scroll set-pieces; not a word of the prose is.
 */

export const HERO = {
  eyebrow: "The Cryptographic Trust Fabric",
  /** rendered as two masked lines; the second half takes the thread gradient */
  headline: ["Two platforms.", "One trust fabric."],
  sub: "Fidar connects human identity, phishing-resistant authentication and AI agent governance through a single cryptographic architecture — built for enterprises where humans, machines and agents all now act on their behalf.",
  note: "HUMANS AUTHENTICATE · MACHINES IDENTIFY · AGENTS ACT — FIDAR MAKES ALL THREE ACCOUNTABLE",
} as const;

/**
 * `value` is split so CountUp can animate the number while the prefix and
 * suffix stay put — "$1.3T" has to count as 1.3, not as a string.
 */
export const STATS = [
  { prefix: "$", to: 1.3, decimals: 1, suffix: "T", label: "Lost globally to financial fraud, every year" },
  { prefix: "", to: 97, decimals: 0, suffix: "%", label: "Of identity attacks are password-based" },
  { prefix: "", to: 2137, decimals: 0, suffix: "%", label: "YoY increase in deepfake attacks" },
] as const;

export const SHIFT = {
  eyebrow: "The Shift",
  headline: "Identity used to mean people. Now it means everything that can act.",
  body: "The enterprise no longer has only employees and applications. It has employees, customers, machines, service accounts and AI agents — all accessing systems, data and each other. Identity infrastructure built for people logging into software wasn't built for identities that act on their own.",
  cards: [
    {
      tag: "Human Layer",
      thread: "human",
      title: "Passwords are the weakest link left standing",
      body: "Phishing and credential stuffing still open the majority of breaches — and stolen credentials from old leaks remain valid today.",
    },
    {
      tag: "Agent Layer",
      thread: "agent",
      title: "Agents are appearing faster than they can be governed",
      body: "Copilots and workflow agents are calling APIs and moving data today — most without an owner, a policy, or an audit trail.",
    },
    {
      tag: "Governance Layer",
      thread: "neutral",
      title: "Two problems, usually two vendors",
      body: "Human and machine identity are typically governed by separate tools, with no shared source of trust between them.",
    },
  ],
} as const;

export const PLATFORMS = {
  eyebrow: "The Fidar Platform",
  headline: "Two platforms. One cryptographic trust fabric.",
  body: "Identi5 governs the humans. Agenti5 governs the agents. Both run on the same cryptographic core — so every identity, human or artificial, is verified, authorized and audited the same way.",
  cards: [
    {
      tag: "01 — Human Identity",
      thread: "human",
      name: "Identi5",
      sub: "Human Identity & Governance Platform",
      desc: "Modern IAM and IGA that replaces vulnerable passwords with phishing-resistant authentication — and governs every access grant for as long as it exists.",
      points: [
        "Passwordless, phishing-resistant authentication & SSO",
        "Identity lifecycle, provisioning and deprovisioning",
        "Access requests, approvals and continuous certification",
      ],
      href: "/platform#identi5",
      cta: "Explore Identi5",
    },
    {
      tag: "02 — Agent Identity",
      thread: "agent",
      name: "Agenti5",
      sub: "Agentic Identity & Governance Platform",
      desc: "Every AI agent gets a verifiable cryptographic identity — discovered, authenticated, governed at runtime, and audited down to the individual action.",
      points: [
        "Continuous discovery of known, unknown and shadow agents",
        "Cryptographic agent identity and attestation",
        "Runtime policy enforcement on every tool call",
      ],
      href: "/platform#agenti5",
      cta: "Explore Agenti5",
    },
  ],
} as const;

/**
 * The six links of the chain.
 *
 * `log` is the line each step writes into the trace panel as you pass it —
 * the section is staged as a request travelling through the fabric, so every
 * step has to produce evidence, not just a caption.
 */
export const CHAIN = {
  eyebrow: "How the Fabric Works",
  headline: "Identity tells you who. Cryptography proves it. Governance decides what happens next.",
  steps: [
    {
      num: "01",
      title: "Identity",
      q: "Who — or what — is this?",
      log: "resolve  actor=agent:invoice-bot  owner=finance-ops",
      status: "RESOLVED",
    },
    {
      num: "02",
      title: "Authentication",
      q: "Can it prove itself?",
      log: "verify   attestation=valid  key=ed25519:9f3c…a71b",
      status: "PROVEN",
    },
    {
      num: "03",
      title: "Authorization",
      q: "What can it access?",
      log: "scope    grant=ledger.read  denied=ledger.write",
      status: "SCOPED",
    },
    {
      num: "04",
      title: "Policy",
      q: "What can it do now?",
      log: "evaluate injection=none  agency=within-bounds",
      status: "ALLOWED",
    },
    {
      num: "05",
      title: "Action",
      q: "What did it do?",
      log: "execute  tool=fetch_invoice  args=redacted",
      status: "SIGNED",
    },
    {
      num: "06",
      title: "Audit",
      q: "Can you prove it?",
      log: "commit   record=immutable  chain=intact",
      status: "SEALED",
    },
  ],
  cta: { label: "See the full architecture", href: "/platform" },
} as const;

/**
 * Solutions, as a browsable index rather than a wall of tiles.
 *
 * The `lede` on each entry is the client's own one-line summary from
 * solutions-industry.html and solutions-role.html — pulled onto the homepage
 * so hovering a row reveals something real instead of just underlining a link.
 */
export const SOLUTIONS = {
  eyebrow: "Solutions",
  headline: "Built for the industries and the people responsible for trust.",
  body: "Every deployment starts from the same fabric, shaped around your industry's regulatory reality and the priorities of the person who owns the problem.",
  tabs: [
    {
      key: "industry",
      label: "By Industry",
      all: { label: "See all industries", href: "/solutions#industry" },
      entries: [
        {
          label: "Banking & Financial Services",
          href: "/solutions#banking",
          lede: "Secure customer authentication, workforce identity and emerging AI agents across the bank — where fraud losses and regulatory scrutiny are both highest.",
          meta: "Authi5 · Identi5 · Agenti5",
        },
        {
          label: "Healthcare & Life Sciences",
          href: "/solutions#healthcare",
          lede: "Protect sensitive access while enabling secure collaboration across employees, partners, applications and AI systems.",
          meta: "Identi5 · Agenti5",
        },
        {
          label: "Government & Public Sector",
          href: "/solutions#government",
          lede: "Protect citizen-facing services and govern workforce and AI identities in highly regulated, high-scrutiny environments.",
          meta: "Authi5 · Identi5 · Platform Core",
        },
        {
          label: "Critical Infrastructure & Energy",
          href: "/solutions#infrastructure",
          lede: "Establish strong identity and governance across privileged users, machines, workloads and autonomous systems.",
          meta: "Identi5 · Agenti5",
        },
      ],
    },
    {
      key: "role",
      label: "By Role",
      all: { label: "See all roles", href: "/solutions#role" },
      entries: [
        {
          label: "CISO",
          href: "/solutions#ciso",
          lede: "Know what can act in your environment. Control what it can do.",
          meta: "One policy set, human and agent",
        },
        {
          label: "IAM / IGA Leader",
          href: "/solutions#iam",
          lede: "Modernize authentication and governance without adding a second silo for agent identity.",
          meta: "A migration path off legacy tooling",
        },
        {
          label: "AI / Platform Leader",
          href: "/solutions#platform",
          lede: "Ship agents with identity, authorization and audit built in — not retrofitted later.",
          meta: "Runtime policy without slowing releases",
        },
        {
          label: "Compliance & Risk Officer",
          href: "/solutions#compliance",
          lede: "Prove who had access, why they had it, and what they did with it.",
          meta: "Continuous, audit-ready evidence",
        },
      ],
    },
  ],
} as const;

/**
 * The manifesto, staged as a tamper-evident ledger.
 *
 * These are the client's six principles, verbatim from company.html's "What We
 * Believe". Rendering them as signed audit entries rather than as a paragraph
 * is the point: the company's argument is that claims should be provable, so
 * the section proves its own claims as you scroll it.
 */
export const LEDGER = {
  eyebrow: "What We Believe",
  headline: "Trust should never be assumed. It should be signed.",
  entries: [
    {
      num: "01",
      title: "Trust should never be assumed",
      body: "Every identity should be known before it's trusted.",
    },
    {
      num: "02",
      title: "Every credential should be protected",
      body: "Shared secrets are a liability the moment they're created.",
    },
    {
      num: "03",
      title: "Every permission should have a purpose",
      body: "Access without a reason is access waiting to be misused.",
    },
    {
      num: "04",
      title: "Every AI agent should have an identity",
      body: "No anonymous agents. No unowned agents.",
    },
    {
      num: "05",
      title: "Every autonomous action should be attributable",
      body: "If a system acted, someone should be able to prove who authorized it.",
    },
    {
      num: "06",
      title: "Every decision should be auditable",
      body: "Systems should be designed to trust — by design, not by exception.",
    },
  ],
  sign: "This is Fidar",
} as const;

export const CLOSING = {
  eyebrow: "Book a Demo",
  headline: "The enterprise is becoming autonomous. Make sure it stays trustworthy.",
  steps: [
    "Secure your humans",
    "Authenticate your customers",
    "Govern your agents",
    "Prove every action",
  ],
} as const;
