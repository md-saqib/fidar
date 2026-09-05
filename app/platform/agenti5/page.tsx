import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "agenti5",
  path: "/platform/agenti5/",
  title: "Agenti5",
  description:
    "Discover, identify, authenticate, govern and optimize AI agents across the enterprise — with Zero Trust policy and attributable proof at the moment of action.",
});

/**
 * Agenti5 — the autonomy plane.
 *
 * Hero and close only for now; the body sections are being built one at a
 * time. Copy is the client's own, from the 3 Sep static site.
 */
export default function Agenti5Page() {
  return (
    <>
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Agenti5" },
        ]}
        eyebrow="Agenti5 · Agentic Identity & Governance"
        headline="Give every AI agent an identity. Give every action accountability."
        sub="Discover, identify, authenticate, govern and optimize AI agents across the enterprise — with Zero Trust policy and attributable proof at the moment of action."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <PlaneSwitch current="Agenti5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Prove which agent acted, under whose authority, against which policy and with what result."
      />
    </>
  );
}
