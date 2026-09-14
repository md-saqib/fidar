import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import AgentOrbit from "@/components/agenti5/AgentOrbit";
import { AUTHENTICATE, DISCOVER, GOVERN, IDENTIFY, OPTIMIZE } from "@/components/agenti5/shaders";
import BeatSequence from "@/components/platform/BeatSequence";
import ProductHero from "@/components/platform/ProductHero";
import ProductShowcase from "@/components/platform/ProductShowcase";
import SceneStages from "@/components/platform/SceneStages";
import StatementBanner from "@/components/platform/StatementBanner";
import ThreatStats from "@/components/veri5/ThreatStats";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "agenti5",
  path: "/platform/agenti5/",
  title: "Agenti5",
  description:
    "The Agentic Trust Center — discover, identify, authenticate, govern and optimize AI agents across the enterprise, with Zero Trust policy and attributable proof at the moment of action.",
});

const STATS = [
  { value: "109:1", caption: "Machine-to-human identity ratio.", ramp: 0 },
  { value: "1.3B", caption: "AI agents expected by 2028", ramp: 2, source: "Palo Alto Networks, \n2026 Identity Security Landscape" },
  {
    value: "60 – 85%",
    caption: "Less token spend, with Optimize $670,000+ Average additional breach cost associated with Shadow AI.",
    ramp: 4,
    source: "IBM, 2025 Cost of a Data Breach Report",
  },
] as const;

const STACK = {
  eyebrow: "The agentic stack",
  headline: "AI changed. The security model didn’t.",
  lead: "Employees don’t act alone anymore — they collaborate with AI. AI acts, decides, retrieves, connects and executes. Yet almost every AI interaction today happens without identity.",
  beats: [
    { label: "Human", note: "Employees and operators — the only layer most security was ever designed around." },
    { label: "AI agent", note: "Autonomous execution, acting on someone’s behalf and very often with their access." },
    { label: "Runtime", note: "Execution and orchestration, where one request quietly becomes many steps." },
    { label: "LLM", note: "Model reasoning that decides what happens next — and can be talked out of its own guardrails." },
    { label: "Tools & APIs", note: "Integrations and connectors: the point where a decision becomes a capability." },
    { label: "Systems", note: "Internal data and enterprise systems, reached through every layer above." },
    { label: "Action", note: "Executed and logged. With Agenti5, attributable to an identity, an authority and a policy." },
  ],
} as const;

const THREATS = {
  eyebrow: "The new attack surface",
  headline: "Your infrastructure has Zero Trust. Your AI doesn’t.",
  items: [
    { num: "01", title: "Jailbreaks", body: "Models talked out of their own guardrails, one clever prompt at a time." },
    { num: "02", title: "Prompt injection", body: "Instructions smuggled inside content an agent was only supposed to read." },
    { num: "03", title: "Browser data leakage", body: "Copilots with tabs open to everything, and no boundary on what leaves." },
    { num: "04", title: "Shadow agents", body: "Agents nobody registered, running with access nobody reviewed." },
  ],
} as const;

const PILLARS = {
  eyebrow: "Meet Agenti5",
  headline: "From shadow AI to governed autonomy.",
  lead: "Five controls that turn autonomous AI from an unmanaged surface into governed infrastructure.",
  stages: [
    {
      tag: "DISCOVER",
      readout: "agents discovered",
      value: 184,
      frag: DISCOVER,
      title: "Find every agent.",
      body: "Discover authorized and shadow agents across the enterprise — with their MCP connections, tools, owners, access, capabilities and risk.",
    },
    {
      tag: "IDENTIFY",
      readout: "identity",
      value: "CRYPTOGRAPHIC",
      frag: IDENTIFY,
      title: "Give every agent an identity.",
      body: "Issue a unique, cryptographic identity tied to each agent’s owner, purpose, permissions, environment and trust context.",
    },
    {
      tag: "AUTHENTICATE",
      readout: "verification",
      value: "CONTINUOUS",
      frag: AUTHENTICATE,
      title: "Verify before they act.",
      body: "Cryptographically authenticate and continuously verify every agent — credential, provenance and authority — before granting access or allowing actions.",
    },
    {
      tag: "GOVERN",
      readout: "every outcome",
      value: "SIGNED",
      frag: GOVERN,
      title: "Control every decision. Prove every action.",
      body: "Enforce least privilege, human approval, DLP, kill controls and runtime policy — with an immutable record of every action, decision and outcome.",
    },
    {
      tag: "OPTIMIZE",
      readout: "token reduction",
      value: "UP TO 85%",
      frag: OPTIMIZE,
      title: "Make every token count.",
      body: "Optimize structured data and prompts in real time, reducing unnecessary token consumption and AI cost by up to 60–85%.",
    },
  ],
} as const;

const AT_ACTION = {
  eyebrow: "At the moment of action",
  headline: "Identity moves to where the consequence is.",
  stages: [
    {
      tag: "IDENTITY",
      title: "An identity for every agent",
      body: "Each agent carries a unique identity with an owner, a purpose, an environment and a lifecycle — not a shared service account that four workflows happen to use.",
    },
    {
      tag: "AUTHORITY",
      title: "Authority, verified before the tool call",
      body: "Credential, provenance and authority checked before the agent reaches a system or a tool. Knowing which model is running is not the same as knowing what it is allowed to do.",
    },
    {
      tag: "POLICY",
      title: "Policy at runtime",
      body: "Least privilege, human approval, DLP and kill controls applied to the call being made — so an exfiltration attempt is refused rather than reported the next morning.",
    },
    {
      tag: "PROOF",
      title: "Signed, attributable proof",
      body: "Which agent acted, under whose authority, against which policy and with what result — recorded as a cryptographic proof rather than reconstructed from logs.",
    },
  ],
} as const;

const RUNTIME = {
  eyebrow: "Runtime governance",
  headline: "Built for agent behavior, \nnot just human behavior.",
  items: [
    {
      num: "Prompts",
      title: "Injection Shield",
      body: "Detect and control prompt injection, jailbreak and malicious instruction patterns before they become consequential action.",
    },
    {
      num: "Data",
      title: "DLP & tokenization",
      body: "Protect sensitive data as agents interact with models, APIs, tools and enterprise systems.",
    },
    {
      num: "Discovery",
      title: "Shadow AI sensor",
      body: "Discover unsanctioned AI services and agent activity touching the enterprise network.",
    },
    {
      num: "Detection",
      title: "Deception canaries",
      body: "Use controlled signals to detect unauthorized access patterns and suspicious autonomous behavior.",
    },
    {
      num: "Cost",
      title: "Token budgets",
      body: "Control model usage by agent, workflow or team and eliminate unnecessary consumption.",
    },
    {
      num: "Routing",
      title: "Provider optimization",
      body: "Route workloads based on policy, cost, performance and business requirements.",
    },
  ],
} as const;

export default function Agenti5Page() {
  return (
    <>
      <ProductHero
        name="Agenti5"
        eyebrow="The Agentic Trust Center"
        line="Trust every AI agent. Verify every AI action."
        body="As AI agents become autonomous workers, Agenti5 ensures every identity is verified, every action is governed and every decision is accountable. Because AI without trust is just automation without control."
        secondary={{ label: "See the platform", href: "/platform" }}
        site="https://agenti5.ai/"
      >
        <AgentOrbit className="mx-auto w-full max-w-176" />
      </ProductHero>

      <ThreatStats eyebrow="The AI workforce is here" stats={STATS} />

      <BeatSequence {...STACK} />

      <NumberedGrid {...THREATS} columns={4} />

      <SceneStages {...PILLARS} />

      <ProductShowcase figure="agenti5" {...AT_ACTION} />

      <NumberedGrid {...RUNTIME} columns={3} className="bg-canvas-2" />

      <StatementBanner
        eyebrow="A different layer of the stack"
        headline="Traditional security protects applications. Agenti5 protects decisions."
        body="Agenti5 moves identity to the moment of action — so the enterprise can prove which agent acted, under whose authority, against which policy and with what result."
        cta={{ label: "Run an Agenti5 PoC", href: "https://agenti5.ai/", target: "_blank" }}
      />

      <PageClosing eyebrow="Book a Demo" headline="Build trust into what acts next." />
    </>
  );
}
