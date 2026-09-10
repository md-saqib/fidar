import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import ProductShowcase from "@/components/platform/ProductShowcase";
import StatementBanner from "@/components/platform/StatementBanner";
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
  headline:
    "Bind the user, the trusted device and the verified application into one authenticated interaction.",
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

const DEFENCE = {
  eyebrow: "Multi-layered defense",
  headline: "The Triangle of Trust — plus continuous risk.",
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
      title: "Behavioral intelligence",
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
  eyebrow: "Protecting every touchpoint",
  headline: "Built around the banking journey.",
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
  ],
} as const;

const ADVANTAGE = {
  eyebrow: "The Veri5 advantage",
  headline: "Stop account takeover at the authentication boundary.",
  items: [
    {
      num: "01",
      title: "Reduce fraud risk",
      body: "Make compromised credentials far less useful by binding trust to device, cryptography and context.",
    },
    {
      num: "02",
      title: "Eliminate friction",
      body: "Remove passwords and OTP-heavy journeys from everyday customer authentication.",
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
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Veri5" },
        ]}
        eyebrow="Veri5 · High-Assurance Authentication"
        headline="Is that a real customer?"
        sub="A phishing-resistant, post-quantum-ready authentication platform for banking and payments — built to reduce account takeover, credential compromise and authentication fraud without adding customer friction."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <ProductShowcase figure="veri5" {...TRIANGLE} />

      <NumberedGrid {...DEFENCE} columns={3} />

      <StatementBanner
        eyebrow="Why authentication must change"
        headline="Render stolen data useless. Eliminate friction. Build trust."
        body="Attackers no longer need to guess credentials — they can buy them, phish them, intercept OTPs, hijack sessions or automate account takeover. Veri5 shifts the security boundary from “what does the customer know?” to “can this customer, device and interaction be trusted right now?”"
        cta={{ label: "Explore a Veri5 PoC", href: "/book-a-demo" }}
      />

      <NumberedGrid {...JOURNEY} columns={4} />

      <NumberedGrid {...ADVANTAGE} columns={4} className="bg-canvas-2" />

      <PlaneSwitch current="Veri5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Establish trust in the customer, the device and the transaction — not a reusable secret."
        secondary={{ label: "Banking use cases", href: "/solutions" }}
      />
    </>
  );
}
