import Manifesto from "@/components/company/Manifesto";
import Offices from "@/components/company/Offices";
import Story from "@/components/company/Story";
import Team from "@/components/company/Team";
import VisionMission from "@/components/company/VisionMission";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import OfficeOrbit from "@/components/hero/OfficeOrbit";
import { pageMetadata } from "@/lib/seo";

const COMPANY_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Company" }],
  eyebrow: "Company",
  headline: "Built for a world",
  accent: "where machines can act.",
  sub: "Fidar was founded by fraud and security professionals who saw a fundamental shift coming: identity was no longer going to be only about people.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "Meet the Team", href: "#team", variant: "ghost" as const },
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
      <PageHero {...COMPANY_HERO} visual={<OfficeOrbit />} />

      {/* the profile, with the name's meaning rising against it */}
      <Story />

      <VisionMission />

      {/* <Facts /> */}

      <Team />

      <Manifesto />

      {/* four cities, each showing its own local time */}
      <Offices />

      <PageClosing {...COMPANY_CLOSING} />
    </>
  );
}
