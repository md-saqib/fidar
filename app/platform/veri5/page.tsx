import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import ProductShowcase from "@/components/platform/ProductShowcase";
import StatementBanner from "@/components/platform/StatementBanner";
import RoiEntry from "@/components/roi/RoiEntry";
import AttackVectors from "@/components/solutions/AttackVectors";
import AiPowered from "@/components/veri5/AiPowered";
import DefenceLayers from "@/components/veri5/DefenceLayers";
import ThreatStats from "@/components/veri5/ThreatStats";
import TrustSequence from "@/components/veri5/TrustSequence";
import Veri5Hero from "@/components/veri5/Veri5Hero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "veri5",
  path: "/platform/veri5/",
  title: "Veri5",
  description:
    "Phishing-resistant, post-quantum-ready customer authentication for banking and payments — built to reduce account takeover and authentication fraud without adding friction.",
});

const TRIANGLE = {
  eyebrow: "The Triangle of Trust",
  headline: "Bind the user, the trusted device and the verified application into one authenticated interaction.",
  stages: [
    {
      tag: "USER",
      title: "The real customer",
      body: "Establish that the person on the other end is the customer, not a credential that happens to be correct. Biometric and cryptographic factors replace the reusable secret that anyone can phish, buy or replay.",
    },
    {
      tag: "DEVICE",
      title: "A device worth trusting",
      body: "Detect rooted, jailbroken, malware-compromised or otherwise untrusted devices before authentication succeeds — the device is bound into the identity, not merely counted as a second factor.",
    },
    {
      tag: "APP",
      title: "A verified application",
      body: "Cryptographically verify that the app asking for trust is the app you published. Without this leg the other two can be replayed through anything that speaks the protocol.",
    },
    {
      tag: "RISK",
      title: "Continuous risk, not a one-time check",
      body: "Touch, keystroke and navigation patterns, network and location signals — evaluated in real time, so trust established at login can be withdrawn at the transaction.",
    },
  ],
} as const;

const PRIMITIVES = {
  eyebrow: "Shared trust primitives",
  headline: "The same proof layer, \napplied differently.",
  items: [
    {
      num: "Identity",
      title: "Cryptographic identity",
      body: "Bind identities to trustworthy credentials, devices, applications or agent provenance.",
    },
    {
      num: "Access",
      title: "Authentication & authorization",
      body: "Establish who or what is acting, then evaluate whether the requested access or action is permitted.",
    },
    {
      num: "Policy",
      title: "Policy-driven governance",
      body: "Translate enterprise policy into enforceable controls across humans, applications and autonomous systems.",
    },
    {
      num: "Evidence",
      title: "Verifiable proof",
      body: "Create an attributable record of identity, authority, decision and consequential action.",
    },
    {
      num: "Cryptography",
      title: "Algorithm agility",
      body: "Design cryptographic dependencies so enterprises can evolve toward post-quantum algorithms without identity re-platforming.",
    },
    {
      num: "Ecosystem",
      title: "Integration-first",
      body: "Work with existing IdPs, SIEMs, applications, APIs, cloud platforms and security controls rather than replacing the entire stack.",
    },
  ],
} as const;

const DEFENCE = {
  eyebrow: "The controls underneath",
  headline: "Six independent signals, \nresolved into one decision.",
  items: [
    {
      num: "Cryptography",
      title: "PQC-secure architecture",
      body: "Device-bound cryptographic identity and algorithm agility designed for the post-quantum transition.",
    },
    {
      num: "Binding",
      title: "Triangle of Trust",
      body: "Cryptographically bind the user, trusted device and verified application into one authenticated interaction.",
    },
    {
      num: "Device",
      title: "Device integrity",
      body: "Detect rooted, jailbroken, malware-compromised or otherwise untrusted devices before authentication succeeds.",
    },
    {
      num: "Behavior",
      title: "Behavioral biometrics",
      body: "Use touch, keystroke and navigation patterns to identify abnormal or non-human behavior in real time.",
    },
    {
      num: "Location",
      title: "Location & perimeter intelligence",
      body: "Evaluate network and contextual signals to identify suspicious origins and anomalous location patterns.",
    },
    {
      num: "Transactions",
      title: "Transaction trust",
      body: "Cryptographically bind high-risk customer actions and payment events to the authenticated context.",
    },
  ],
} as const;

const JOURNEY = {
  eyebrow: "Protecting Every Touchpoint",
  headline: "Built around the \nbanking & Payments journey.",
  items: [
    {
      num: "01",
      title: "Digital banking",
      body: "Passwordless, phishing-resistant authentication across mobile and internet banking, account access and high-risk requests.",
    },
    {
      num: "02",
      title: "3DS 2.0",
      body: "Reduce OTP dependency and authentication friction across card-not-present payment journeys.",
    },
    {
      num: "03",
      title: "Contact center",
      body: "Authenticate customers without relying on security questions, static PINs or easily impersonated personal data.",
    },
    {
      num: "04",
      title: "ATM & CCDM",
      body: "Use the trusted smartphone as a secure key for cardless and PIN-less interactions.",
    },
    {
      num: "05",
      title: "Instant Payments",
      body: "Secure real-time payment initiation, beneficiary additions and high-risk transfers with strong, frictionless authentication (Zero OTP)",
    },
    {
      num: "06",
      title: "Local Card Schemes",
      body: "Enable phishing-resistant authentication for Jaywan, RuPay, mada and other domestic card schemes across digital and CNP journeys.",
    },
  ],
} as const;

const ADVANTAGE = {
  eyebrow: "The Veri5 advantage",
  headline: "Strategic Value: Where Security, Compliance and Experience Converge",
  items: [
    {
      num: "01",
      title: "Reduce fraud risk",
      body: "Make compromised credentials far less useful by binding trust to device, cryptography and context.",
    },
    {
      num: "02",
      title: "Eliminate friction",
      body: "Eliminate passwords and OTP-heavy journeys from everyday customer authentication.",
    },
    {
      num: "03",
      title: "Strengthen compliance",
      body: "Support high-assurance authentication requirements with auditable controls and evidence.",
    },
    {
      num: "04",
      title: "Reduce authentication cost",
      body: "Lower dependency on OTP infrastructure and repetitive manual verification journeys.",
    },
  ],
} as const;

export default function Veri5Page() {
  return (
    <>
      <Veri5Hero />

      <ThreatStats />

      <RoiEntry />

      <DefenceLayers />

      <NumberedGrid {...DEFENCE} columns={3} footer={<AiPowered />} />

      <ProductShowcase figure="veri5" {...TRIANGLE} />

      <NumberedGrid {...JOURNEY} columns={3} highlight />

      <StatementBanner headline={"Render stolen data useless.\nEliminate friction. Build trust."} emphasis />

      <NumberedGrid {...ADVANTAGE} columns={4} className="bg-canvas-2" />

      <NumberedGrid {...PRIMITIVES} columns={6} />

      <TrustSequence />

      <AttackVectors />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Establish trust in the customer, the device and the transaction — not a reusable secret."
        secondary={{ label: "Banking use cases", href: "/solutions#banking" }}
      />
    </>
  );
}
