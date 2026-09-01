import Join from "@/components/company/Join";
import Manifesto from "@/components/company/Manifesto";
import Offices from "@/components/company/Offices";
import Story from "@/components/company/Story";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import { COMPANY_CLOSING, COMPANY_HERO } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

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
