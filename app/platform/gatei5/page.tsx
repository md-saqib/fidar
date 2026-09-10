import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import FlowRail from "@/components/platform/FlowRail";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import ProductShowcase from "@/components/platform/ProductShowcase";
import StatementBanner from "@/components/platform/StatementBanner";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "gatei5",
  path: "/platform/gatei5/",
  title: "Gatei5",
  description:
    "Zero Trust access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted, without changing application code.",
});

const GATE = {
  eyebrow: "Access without implicit trust",
  headline: "From network access to application-level least privilege.",
  stages: [
    {
      tag: "GATEWAY",
      title: "Zero Trust Access Gateway",
      body: "A secure reverse-proxy entry point that hides backends and evaluates identity and policy before a connection is made — the application is never on the network the request came from.",
    },
    {
      tag: "CONTEXT",
      title: "Context-aware policy",
      body: "Evaluate identity, role, endpoint posture, network, location, time and application sensitivity for each access decision, rather than granting a session and trusting it thereafter.",
    },
    {
      tag: "VENDORS",
      title: "Third-party access",
      body: "Give vendors, partners and contractors only the application-specific, time-bound access they need — no VPN, no flat network, no standing account to forget about.",
    },
    {
      tag: "DEVICE",
      title: "Continuous device trust",
      body: "Continuously evaluate OS, patch posture, firewall, encryption, AV and device integrity. Posture that fails mid-session ends the session.",
    },
  ],
} as const;

const CAPABILITIES = {
  eyebrow: "One trusted front door",
  headline: "Every access request earns its trust, continuously.",
  items: [
    {
      num: "Gateway",
      title: "Zero Trust Access Gateway",
      body: "A secure reverse-proxy entry point that hides backends and evaluates identity and policy before connection.",
    },
    {
      num: "Federation",
      title: "Unified SSO & strong authentication",
      body: "Support modern federation while adding strong authentication and step-up controls to applications that do not natively support them.",
    },
    {
      num: "Policy",
      title: "Context-aware policy",
      body: "Evaluate identity, role, endpoint posture, network, location, time and application sensitivity for each access decision.",
    },
    {
      num: "Posture",
      title: "Continuous device trust",
      body: "Continuously evaluate OS, patch posture, firewall, encryption, AV and device integrity.",
    },
    {
      num: "Vendors",
      title: "Third-party access",
      body: "Give vendors, partners and contractors only the application-specific, time-bound access they need.",
    },
    {
      num: "Audit",
      title: "Session visibility & audit",
      body: "Tie access requests, policy decisions and sessions back to verified identities for monitoring and forensics.",
    },
  ],
} as const;

const LEGACY_FLOW = {
  eyebrow: "Legacy modernization",
  headline: "Put old applications behind modern trust controls.",
  lead: "Gatei5 can secure web, SaaS, legacy client-server, RDP, SSH and OT access paths without requiring application code changes.",
  steps: [
    { label: "User / vendor", note: "Whoever is asking — employee, partner or contractor." },
    { label: "Device check", note: "Posture evaluated before a connection exists." },
    { label: "Gatei5", note: "The single entry point; backends stay hidden." },
    { label: "Policy", note: "Identity, role, context and sensitivity, per request." },
    { label: "Session", note: "Brokered, bounded and continuously re-evaluated." },
    { label: "Application", note: "Modern, legacy or OT — unchanged." },
  ],
} as const;

export default function Gatei5Page() {
  return (
    <>
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Gatei5" },
        ]}
        eyebrow="Gatei5 · Zero Trust Access"
        headline="One trusted front door for every application."
        sub="Runtime access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <ProductShowcase figure="gatei5" {...GATE} />

      <NumberedGrid {...CAPABILITIES} columns={3} />

      <FlowRail {...LEGACY_FLOW} className="bg-canvas-2" />

      <StatementBanner
        eyebrow="Legacy, without the rewrite"
        headline="The application does not have to change for the trust model to."
        body="Web, SaaS, legacy client-server, RDP, SSH and OT paths all sit behind the same identity, device and policy controls — enforced at the door rather than added to the code."
        cta={{ label: "Discuss Gatei5", href: "/book-a-demo" }}
      />

      <PlaneSwitch current="Gatei5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Secure web, SaaS, legacy, RDP, SSH and OT access — without touching application code."
      />
    </>
  );
}
