import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import CryptoVault from "@/components/trust/CryptoVault";
import RoadmapRail from "@/components/trust/RoadmapRail";
import { pageMetadata } from "@/lib/seo";

const TRUST_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Trust Center" }],
  eyebrow: "Trust Center",
  headline: "Trust should be verifiable, not just promised.",
  sub: "Security is architecture, controls and evidence — not a claim on a page. Fidar's cryptographic core is algorithm-agile, so as standards evolve, your trust fabric evolves with them.",
  ctas: [
    { label: "Talk to Our Security Team", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

const TRUST_CLOSING = {
  eyebrow: "Security Questions",
  headline: "Need a security questionnaire or architecture review?",
} as const;

export const metadata = pageMetadata({
  key: "trust-center",
  path: "/trust-center/",
  title: "Trust Center",
  description:
    "Security is architecture, controls and evidence — not a claim on a page. Fidar's cryptographic core is algorithm-agile and PQC-ready, with certifications listed only once achieved.",
});

export default function TrustCenterPage() {
  return (
    <>
      <PageHero {...TRUST_HERO} />

      {/* the architecture, and a panel that is visibly checking it — the page's
          whole position is that trust is evidence rather than a claim */}
      <CryptoVault />

      {/* framed as in-progress on purpose: the client does not claim a
          certification before it is achieved, so these read as targets */}
      <RoadmapRail />

      <PageClosing {...TRUST_CLOSING} cta="Talk to Our Security Team" />
    </>
  );
}
