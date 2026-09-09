import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import CompareStage from "@/components/why/CompareStage";
import { pageMetadata } from "@/lib/seo";

const WHY_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Why Fidar" }],
  eyebrow: "Why Fidar",
  headline:
    "Identity vendors manage people. AI security vendors watch traffic. Fidar issues identity to both.",
  sub: "Most vendors solve one half of the problem well. Fidar was built from a single cryptographic core so the same architecture governs a person logging in and an agent calling an API.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

const REASONS = {
  eyebrow: "Six Reasons",
  headline: "Why enterprises choose the fabric over a stack of point tools.",
  items: [
    { num: "01", title: "Cryptographic by design", body: "Trust is established through cryptographic identity, not usernames or static credentials." },
    { num: "02", title: "Human + AI", body: "One architecture spanning human identity and agentic identity." },
    { num: "03", title: "Auth + Governance", body: "Don't just authenticate access — govern what happens after." },
    { num: "04", title: "Action-level accountability", body: "Every consequential action can be tied back to a verified identity." },
    { num: "05", title: "Built for regulated industries", body: "Designed where identity, security, privacy and auditability are non-negotiable." },
    { num: "06", title: "Algorithm-agile", body: "Built to evolve as cryptographic standards change, without a rebuild." },
  ],
} as const;

const WHY_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "See the fabric handle a human login and an agent action side by side.",
} as const;

export const metadata = pageMetadata({
  key: "why-fidar",
  path: "/why-fidar/",
  title: "Why Fidar",
  description:
    "Identity vendors manage people. AI security vendors watch traffic. Fidar issues cryptographic identity to both, from a single core — one architecture, one audit trail.",
});

export default function WhyFidarPage() {
  return (
    <>
      <PageHero {...WHY_HERO} />

      {/* The three-way comparison, staged in depth: the two categories of
          point tool turn away and recede, the fabric comes forward. */}
      <CompareStage />

      <NumberedGrid
        eyebrow={REASONS.eyebrow}
        headline={REASONS.headline}
        items={REASONS.items}
      />

      <PageClosing {...WHY_CLOSING} />
    </>
  );
}
