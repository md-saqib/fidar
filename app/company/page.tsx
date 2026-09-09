import Join from "@/components/company/Join";
import Manifesto from "@/components/company/Manifesto";
import Offices from "@/components/company/Offices";
import Story from "@/components/company/Story";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

const COMPANY_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Company" }],
  eyebrow: "Company",
  headline: "Built for a world where machines can act.",
  sub: "Fidar was founded by fraud and security professionals who saw a fundamental shift coming: identity was no longer going to be only about people.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "Careers & Partnerships", href: "mailto:connect@fidar.ai", variant: "ghost" as const },
  ],
};

const COMPANY_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "Let's build the trust fabric for your enterprise.",
} as const;

export const metadata = pageMetadata({
  key: "company",
  path: "/company/",
  title: "Company",
  description:
    "Fidar was founded by fraud and security professionals who saw identity was no longer going to be only about people. Abu Dhabi, Stockholm, Toronto, Bangalore.",
});

export default function CompanyPage() {
  return (
    <>
      <PageHero {...COMPANY_HERO} />

      {/* the story, with the mission rising against it */}
      <Story />

      {/* the six beliefs, as a running sequence rather than a grid — this page
          would otherwise be four card grids in a row */}
      <Manifesto />

      {/* four cities, each showing its own local time */}
      <Offices />

      <Join />

      <PageClosing {...COMPANY_CLOSING} />
    </>
  );
}
