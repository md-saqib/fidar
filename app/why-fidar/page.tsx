import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import CompareStage from "@/components/why/CompareStage";
import { REASONS, WHY_CLOSING, WHY_HERO } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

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
