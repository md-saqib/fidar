import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import VerifyConsole from "@/components/hero/VerifyConsole";
import CryptoVault from "@/components/trust/CryptoVault";
import QuantumTimeline from "@/components/trust/QuantumTimeline";
import RoadmapRail from "@/components/trust/RoadmapRail";
import { pageMetadata } from "@/lib/seo";

const TRUST_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Trust Center" }],
  eyebrow: "Trust Center",
  headline: "Trust should be verifiable,",
  accent: "not just promised.",
  sub: "Security is architecture, controls and evidence — not a claim on a page. Fidar's cryptographic core is algorithm-agile, so as standards evolve toward post-quantum, your trust fabric evolves with them.",
  ctas: [
    { label: "Talk to Our Security Team", href: "/book-a-demo", variant: "primary" as const },
    { label: "Standards & certifications", href: "#standards", variant: "ghost" as const },
  ],
};

const CONTROLS = {
  eyebrow: "Controls, not claims",
  headline: "What the architecture does on every interaction.",
  lead: "Each control below is structural — it holds because of how identity is built, not because a policy says it should.",
  items: [
    {
      num: "Binding",
      title: "Device-bound identity",
      body: "The user, the device and the app are bound together through biometrics, hardware attestation and certificate identity — a credential cannot be lifted and replayed elsewhere.",
    },
    {
      num: "Signing",
      title: "Every interaction signed",
      body: "From login to payment, each consequential interaction is cryptographically signed — not only the session that started it.",
    },
    {
      num: "Evidence",
      title: "Non-repudiable audit trail",
      body: "Interactions and access events are signed and timestamped, giving regulators an immutable record without manual logging.",
    },
    {
      num: "Phishing",
      title: "Domain-bound authentication",
      body: "Authentication is bound to the genuine domain and app, so phishing pages and man-in-the-middle relays receive nothing usable.",
    },
    {
      num: "Breach",
      title: "Nothing reusable to steal",
      body: "With passwords and OTPs removed, breached data gives attackers nothing actionable — stolen PII opens no account.",
    },
    {
      num: "Integrity",
      title: "Device integrity checks",
      body: "Rooted, jailbroken and malware-compromised devices are detected, and bot-driven sessions blocked, before authentication begins.",
    },
  ],
} as const;

const TRUST_CLOSING = {
  eyebrow: "Security questions",
  headline: "Need a security questionnaire or an architecture review?",
} as const;

export const metadata = pageMetadata({
  key: "trust-center",
  path: "/trust-center/",
  title: "Trust Center",
  description:
    "Security is architecture, controls and evidence. Fidar's algorithm-agile, post-quantum-ready core, the controls it enforces on every interaction, and the standards and certifications behind it.",
});

export default function TrustCenterPage() {
  return (
    <>
      <PageHero {...TRUST_HERO} visual={<VerifyConsole />} />

      <QuantumTimeline />

      <CryptoVault />

      <NumberedGrid {...CONTROLS} columns={3} className="bg-canvas-2" />

      <RoadmapRail />

      <PageClosing {...TRUST_CLOSING} cta="Talk to Our Security Team" />
    </>
  );
}
