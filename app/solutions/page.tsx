import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import LensStage from "@/components/solutions/LensStage";
import SolutionsBrowser from "@/components/solutions/SolutionsBrowser";
import { SOLUTIONS_CLOSING, SOLUTIONS_HERO } from "@/content/solutions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "solutions",
  path: "/solutions/",
  title: "Solutions",
  description:
    "Fidar shaped around your industry's regulatory reality, the identity problem you are solving, and what you are accountable for — banking, healthcare, government, CISOs, IAM leaders and more.",
});

export default function SolutionsPage() {
  return (
    <>
      <PageHero {...SOLUTIONS_HERO} />

      {/* Pinned: the three ways in cycle on one stage before the reader is
          asked to pick one from a tab strip. Every entry deep-links into the
          browser below, so the stage doubles as navigation. */}
      <LensStage />

      <SolutionsBrowser />
      <PageClosing {...SOLUTIONS_CLOSING} />
    </>
  );
}
