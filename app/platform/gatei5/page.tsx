import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import GateStage from "@/components/gatei5/GateStage";
import { CONTEXT, GATEWAY, IDENTITY, POSTURE, SESSION } from "@/components/gatei5/shaders";
import BeatSequence from "@/components/platform/BeatSequence";
import ProductHero from "@/components/platform/ProductHero";
import ProductShowcase from "@/components/platform/ProductShowcase";
import SceneStages from "@/components/platform/SceneStages";
import StatementBanner from "@/components/platform/StatementBanner";
import ThreatStats from "@/components/veri5/ThreatStats";
import { pageMetadata } from "@/lib/seo";

const ACCESS_STATS = {
  eyebrow: "The scale of the problem",
  headline: "Every door is a way in.\nMost are left unchecked.",
  stats: [
    {
      value: "48%",
      caption: "of breaches involved a third party.",
      source: "Verizon DBIR 2026",
      ramp: 0,
    },
    {
      value: "63%",
      caption: "of logins involved credentials already compromised elsewhere.",
      source: "Cloudflare Threat Report 2026",
      ramp: 2,
    },
    {
      value: "31%",
      caption: "of breaches began with vulnerability exploitation.",
      ramp: 4,
    },
  ],
};

export const metadata = pageMetadata({
  key: "gatei5",
  path: "/platform/gatei5/",
  title: "Gatei5",
  description:
    "Zero Trust access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted, without changing application code.",
});

const VERIFY = {
  eyebrow: "Continuous verification",
  headline: "Trust is decided before the connection — and for as long as it lasts.",
  lead: "Identity, device posture and context are evaluated before a backend is ever reachable, then re-evaluated for the life of the session.",
  stages: [
    {
      tag: "IDENTITY",
      readout: "federation",
      value: "SSO · MFA · STEP-UP",
      frag: IDENTITY,
      title: "Who is asking",
      body: "Modern federation, with strong authentication and step-up added to applications that never supported them natively.",
    },
    {
      tag: "POSTURE",
      readout: "posture checks",
      value: "6 / 6 PASS",
      frag: POSTURE,
      title: "What they are asking from",
      body: "OS, patch posture, firewall, encryption, AV and device integrity — evaluated before a connection exists.",
    },
    {
      tag: "CONTEXT",
      readout: "signals weighed",
      value: "07",
      frag: CONTEXT,
      title: "Where, when and how sensitive",
      body: "Network, location, time and application sensitivity weighed for each access decision, rather than once per session.",
    },
    {
      tag: "GATEWAY",
      readout: "exposed backends",
      value: "0",
      frag: GATEWAY,
      title: "One door, backends hidden",
      body: "A secure reverse-proxy entry point evaluates identity and policy before connection — the application is never on the network the request came from.",
    },
    {
      tag: "SESSION",
      readout: "session state",
      value: "RE-EVALUATING",
      frag: SESSION,
      title: "Trust that can be withdrawn",
      body: "Brokered sessions are re-evaluated continuously. Posture that fails mid-session ends the session.",
    },
  ],
} as const;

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

const LEGACY_FLOW = {
  eyebrow: "Legacy modernization",
  headline: "Put old applications behind modern trust controls.",
  lead: "Gatei5 can secure web, SaaS, legacy client-server, RDP, SSH and OT access paths without requiring application code changes.",
  beats: [
    { label: "User / vendor", note: "Whoever is asking — an employee, a partner or a contractor — starts at the same front door." },
    { label: "Device check", note: "Posture is evaluated before a connection exists, not after one is already open." },
    { label: "Gatei5", note: "The single entry point. Backends stay hidden from the network the request came from." },
    { label: "Policy", note: "Identity, role, context and application sensitivity, weighed for this request rather than this week." },
    { label: "Session", note: "Brokered, bounded and continuously re-evaluated — and ended the moment posture fails." },
    { label: "Application", note: "Modern, legacy or OT — reached through the gate, and left entirely unchanged." },
  ],
} as const;

const CAPABILITIES = {
  eyebrow: "One trusted front door",
  headline: "Every access request \nearns its trust, continuously.",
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

export default function Gatei5Page() {
  return (
    <>
      <ProductHero
        name="Gatei5"
        eyebrow="Zero Trust access"
        line="One trusted front door for every application."
        body="Runtime access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted."
        secondary={{ label: "See the platform", href: "/platform" }}
      >
        <GateStage className="mx-auto w-full max-w-160" />
      </ProductHero>

      <ThreatStats {...ACCESS_STATS} />

      <SceneStages {...VERIFY} />

      <ProductShowcase figure="gatei5" {...GATE} />

      <BeatSequence {...LEGACY_FLOW} />

      <NumberedGrid {...CAPABILITIES} columns={3} />

      <StatementBanner
        eyebrow="Legacy, without the rewrite"
        headline="The Application Does Not Have To Change For The Trust Model"
        body="Web, SaaS, legacy client-server, RDP, SSH and OT paths all sit behind the same identity, device and policy controls — enforced at the door rather than added to the code."
        cta={{ label: "Discuss Gatei5", href: "/book-a-demo" }}
      />

      <PageClosing eyebrow="Book a Demo" headline="Secure web, SaaS, legacy, RDP, SSH and OT access — without touching application code." />
    </>
  );
}
