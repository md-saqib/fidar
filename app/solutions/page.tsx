import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import LensStage from "@/components/solutions/LensStage";
import SolutionsBrowser from "@/components/solutions/SolutionsBrowser";
import { pageMetadata } from "@/lib/seo";

const SOLUTIONS_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Solutions" }],
  eyebrow: "Solutions",
  headline: "Security for the industries, use cases and people where trust matters most.",
  sub: "Every deployment starts from the same cryptographic fabric, shaped around your industry's regulatory reality, the problem you are solving, and what you are accountable for.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

const SOLUTIONS_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "Tell us your industry, your use case, or your role. We'll show you the fabric built for it.",
} as const;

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
