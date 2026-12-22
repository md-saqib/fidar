import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import AccessChapter from "@/components/identi5/AccessChapter";
import AccessOrbit from "@/components/identi5/AccessOrbit";
import { CONTEXT, GATEWAY, IDENTITY as SIGN_IN, POSTURE, SESSION } from "@/components/identi5/gateShaders";
import { PROVISION, REQUEST, REVIEW, REVOKE, SOD } from "@/components/identi5/shaders";
import BeatSequence from "@/components/platform/BeatSequence";
import ProductHero from "@/components/platform/ProductHero";
import ProductShowcase from "@/components/platform/ProductShowcase";
import SceneStages from "@/components/platform/SceneStages";
import StatementBanner from "@/components/platform/StatementBanner";
import ThreatStats from "@/components/veri5/ThreatStats";
import { pageMetadata } from "@/lib/seo";

const IDENTITY_STATS = {
  eyebrow: "The scale of the problem",
  headline: "Too much access.\nToo little visibility.",
  stats: [
    {
      value: "97%",
      caption: "of identity attacks are password-based.",
      source: "Microsoft Digital Defense Report 2025 / Microsoft Security",
      ramp: 0,
    },
    {
      value: "96%",
      caption: "of organizations say human identities have more access than their roles require.",
      source: "Palo Alto Networks, 2026 Identity Security Landscape",
      ramp: 2,
    },
    {
      value: "12 hours",
      caption: "of additional response time per identity incident, on average, linked to disconnected identity systems.",
      source: "Palo Alto Networks, 2026 Identity Security Landscape",
      ramp: 4,
    },
  ],
};

const ACCESS_STATS = {
  eyebrow: "The scale of the access problem",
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
  key: "identi5",
  path: "/platform/identi5/",
  title: "Identi5",
  description:
    "A unified IAM, identity governance and Zero Trust access layer for the workforce — SSO, phishing-resistant MFA, lifecycle, access reviews, and identity, device posture and policy verified before any modern, cloud, legacy or OT application is reached.",
});

const GOVERNANCE = {
  eyebrow: "Identity Governance & Administration",
  headline: "From “who has access?” \nto “why do they have it?”",
  lead: "Bring approvals, entitlements, certifications and continuous review into the same identity operating model.",
  stages: [
    {
      tag: "PROVISION",
      readout: "provisioning",
      value: "POLICY-BASED",
      frag: PROVISION,
      title: "Access that arrives with the role",
      body: "Joiner events provision exactly what the role defines — on day one, without a ticket someone has to remember to raise.",
    },
    {
      tag: "REQUEST",
      readout: "approval chain",
      value: "3 / 3 SIGNED",
      frag: REQUEST,
      title: "Access requests with a reason",
      body: "Structured request and approval workflows for applications, roles and entitlements — every grant keeps the approval that produced it.",
    },
    {
      tag: "REVIEW",
      readout: "entitlements certified",
      value: 12408,
      frag: REVIEW,
      title: "Continuous reviews",
      body: "Revalidate access against role, risk, usage, ownership and business context — continuously, rather than once a year.",
    },
    {
      tag: "SOD",
      readout: "toxic combinations",
      value: "BLOCKED",
      frag: SOD,
      title: "Segregation of duties",
      body: "Detect and prevent toxic access combinations — the approver who can also pay — before they become control failures.",
    },
    {
      tag: "REVOKE",
      readout: "leaver access",
      value: "WITHDRAWN",
      frag: REVOKE,
      title: "Access that leaves with the person",
      body: "Mover and leaver events withdraw what the role no longer justifies, with the revocation recorded as evidence.",
    },
  ],
} as const;

const CONTROL_PLANE = {
  eyebrow: "Identity & access management",
  headline: "One control plane for workforce identity.",
  stages: [
    {
      tag: "SSO",
      title: "SSO & IdP",
      body: "Centralize authentication across enterprise applications and reduce fragmented identity journeys — one place a workforce identity is established, rather than one per application.",
    },
    {
      tag: "MFA",
      title: "Phishing-resistant MFA",
      body: "Apply stronger authentication where risk, policy or application sensitivity requires it, rather than applying the same friction everywhere and calling it a standard.",
    },
    {
      tag: "LIFECYCLE",
      title: "Identity lifecycle",
      body: "Automate joiner, mover and leaver processes with policy-based provisioning and deprovisioning — so access arrives with the role and leaves with it.",
    },
    {
      tag: "REVIEWS",
      title: "Certification & revocation",
      body: "Revalidate access against role, risk, usage and ownership. A review that cannot take an entitlement away is a report, not a control.",
    },
  ],
} as const;

const LIFE = {
  eyebrow: "Entitlements with a reason",
  headline: "Every grant keeps its own record, from request to revocation.",
  lead: "Approvals, certifications and revocations are recorded as they happen — so an audit reads the history instead of reconstructing it.",
  beats: [
    { label: "Requested", note: "A person, a role or a system asks for access — through a structured workflow, not an email." },
    { label: "Approved", note: "The owner and the policy agree, and the approval is attached to the grant it produced." },
    { label: "Provisioned", note: "Access lands in the application automatically, bounded by role and, where it should be, by time." },
    { label: "Used", note: "Usage is observed, so a review can tell access that is needed from access that is merely held." },
    { label: "Reviewed", note: "Revalidated against role, risk, usage and ownership — continuously rather than once a year." },
    { label: "Revoked", note: "When the reason ends, so does the access. Mover and leaver events withdraw it without waiting for a ticket." },
    { label: "Evidenced", note: "Every step above, recorded as it happened and ready for audit." },
  ],
} as const;

const OPERATING_MODEL = {
  eyebrow: "One operating model",
  headline: "Identity that keeps \nits own record.",
  items: [
    {
      num: "Lifecycle",
      title: "Joiner, mover, leaver",
      body: "Provisioning and deprovisioning driven by the role a person actually holds, not by a ticket someone remembered to raise.",
    },
    {
      num: "Approvals",
      title: "Entitlements with a reason",
      body: "Every grant carries the policy and the approval that produced it, so a review has something to review against.",
    },
    {
      num: "Elevation",
      title: "Privileged access",
      body: "Elevated rights treated as a state with an expiry rather than a permanent property of an account.",
    },
    {
      num: "Non-employees",
      title: "Vendors and contractors",
      body: "Non-employee identities governed on the same plane, with the time bounds their engagements already have.",
    },
    {
      num: "Audit",
      title: "Audit-ready evidence",
      body: "Approvals, certifications and revocations recorded as they happen, rather than reconstructed at audit.",
    },
    {
      num: "Ecosystem",
      title: "Integration-first",
      body: "Work with the IdPs, HR systems, applications and SIEMs already in place instead of replacing the stack around them.",
    },
  ],
} as const;

const VERIFY = {
  eyebrow: "Continuous verification",
  headline: "Trust is decided before the connection — and for as long as it lasts.",
  lead: "Identity, device posture and context are evaluated before a backend is ever reachable, then re-evaluated for the life of the session.",
  stages: [
    {
      tag: "IDENTITY",
      readout: "federation",
      value: "SSO · MFA · STEP-UP",
      frag: SIGN_IN,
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
  lead: "Identi5 can secure web, SaaS, legacy client-server, RDP, SSH and OT access paths without requiring application code changes.",
  beats: [
    { label: "User / vendor", note: "Whoever is asking — an employee, a partner or a contractor — starts at the same front door." },
    { label: "Device check", note: "Posture is evaluated before a connection exists, not after one is already open." },
    { label: "Identi5", note: "The single entry point. Backends stay hidden from the network the request came from." },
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

export default function Identi5Page() {
  return (
    <>
      <ProductHero
        name="Identi5"
        eyebrow="Identity, governance & Zero Trust access"
        line="Know who has access. Govern why. Enforce it at the door."
        body="A unified IAM, identity governance and Zero Trust access layer for the workforce — SSO, phishing-resistant MFA, lifecycle and access reviews, with identity, device posture and policy verified at the door."
        secondary={{ label: "See the platform", href: "/platform" }}
      >
        <AccessOrbit className="mx-auto w-full max-w-160" />
      </ProductHero>

      <ThreatStats {...IDENTITY_STATS} />

      <SceneStages {...GOVERNANCE} />

      <ProductShowcase figure="identi5" {...CONTROL_PLANE} />

      <BeatSequence {...LIFE} />

      <NumberedGrid {...OPERATING_MODEL} columns={3} />

      <AccessChapter
        tag="Zero Trust access"
        ghost="Zero Trust"
        headline="One trusted front door for every application."
        body="Runtime access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted, without changing a line of application code."
      />

      <ThreatStats {...ACCESS_STATS} />

      <SceneStages {...VERIFY} />

      <ProductShowcase figure="gateway" {...GATE} />

      <BeatSequence {...LEGACY_FLOW} />

      <StatementBanner
        eyebrow="Legacy, without the rewrite"
        headline="The Application Does Not Have To Change For The Trust Model"
        body="Web, SaaS, legacy client-server, RDP, SSH and OT paths all sit behind the same identity, device and policy controls — enforced at the door rather than added to the code."
        cta={{ label: "Discuss Identi5", href: "/book-a-demo" }}
      />

      <NumberedGrid {...CAPABILITIES} columns={3} />

      <StatementBanner
        eyebrow="Cryptographic agility"
        headline="Identity architecture \nthat can evolve with cryptography."
        body="Identi5 is designed around algorithm agility, so the enterprise can move toward post-quantum cryptographic standards without rebuilding the identity layer from scratch."
        cta={{ label: "Visit the Trust Center", href: "/trust-center" }}
      />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Govern every identity, and secure every application it reaches — without touching application code."
      />
    </>
  );
}
