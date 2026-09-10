import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import FlowRail from "@/components/platform/FlowRail";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import ProductShowcase from "@/components/platform/ProductShowcase";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "agenti5",
  path: "/platform/agenti5/",
  title: "Agenti5",
  description:
    "Discover, identify, authenticate, govern and optimize AI agents across the enterprise — with Zero Trust policy and attributable proof at the moment of action.",
});

const PILLARS = {
  eyebrow: "Five pillars",
  headline: "From shadow AI to governed autonomy.",
  items: [
    {
      num: "01",
      title: "Discover",
      body: "Find sanctioned, unknown and shadow AI agents, MCP connections, tools, owners and activity.",
    },
    {
      num: "02",
      title: "Identify",
      body: "Give each agent a unique identity, owner, purpose, environment, capability profile and lifecycle.",
    },
    {
      num: "03",
      title: "Authenticate",
      body: "Verify agent identity, credential, provenance and authority before it reaches systems or tools.",
    },
    {
      num: "04",
      title: "Govern",
      body: "Enforce least privilege, human approval, DLP, kill controls, runtime policy and audit.",
    },
    {
      num: "05",
      title: "Optimize",
      body: "Manage token budgets, reduce unnecessary model usage and improve how agents select providers and execute workloads.",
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

const SIGNING = {
  eyebrow: "Action signing",
  headline: "Every consequential action deserves a proof.",
  lead: "Agenti5 moves identity to the moment of action — so the enterprise can prove which agent acted, under whose authority, against which policy and with what result.",
  steps: [
    { label: "Agent ID", note: "A unique, owned identity — not a shared key." },
    { label: "Authority", note: "What this agent has been permitted to do." },
    { label: "Policy", note: "Evaluated against the specific call being made." },
    { label: "Tool call", note: "The action itself, brokered rather than blind." },
    { label: "Decision", note: "Allow, block, or escalate to a human." },
    { label: "Proof", note: "A signed, attributable record of all five." },
  ],
} as const;

const RUNTIME = {
  eyebrow: "Runtime governance",
  headline: "Built for agent behavior, not just human behavior.",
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
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Agenti5" },
        ]}
        eyebrow="Agenti5 · Agentic Identity & Governance"
        headline="Give every AI agent an identity. Give every action accountability."
        sub="Discover, identify, authenticate, govern and optimize AI agents across the enterprise — with Zero Trust policy and attributable proof at the moment of action."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <NumberedGrid {...PILLARS} columns={3} />

      <ProductShowcase figure="agenti5" {...AT_ACTION} />

      <FlowRail {...SIGNING} className="bg-canvas-2" />

      <NumberedGrid {...RUNTIME} columns={3} />

      <PlaneSwitch current="Agenti5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Prove which agent acted, under whose authority, against which policy and with what result."
      />
    </>
  );
}
