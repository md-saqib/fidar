import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import Chapters from "@/components/platform/Chapters";
import CoreOrbit from "@/components/platform/CoreOrbit";
import FabricStack from "@/components/platform/FabricStack";
import PlaneArchitecture from "@/components/platform/PlaneArchitecture";
import StatementBanner from "@/components/platform/StatementBanner";
import { pageMetadata } from "@/lib/seo";

const PLATFORM_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Platform" }],
  eyebrow: "The Fidar Platform",
  headline: "One cryptographic core. Four security planes.",
  sub: "Fidar is a trust architecture — not another security silo. Veri5, Identi5, Gatei5 and Agenti5 solve different problems while sharing identity, policy, cryptography and proof.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    {
      label: "Visit the Trust Center",
      href: "/trust-center",
      variant: "ghost" as const,
    },
  ],
};

const PRIMITIVES = {
  eyebrow: "Shared trust primitives",
  headline: "The same proof layer, applied differently.",
  items: [
    {
      num: "Identity",
      title: "Cryptographic identity",
      body: "Bind identities to trustworthy credentials, devices, applications or agent provenance.",
    },
    {
      num: "Access",
      title: "Authentication & authorization",
      body: "Establish who or what is acting, then evaluate whether the requested access or action is permitted.",
    },
    {
      num: "Policy",
      title: "Policy-driven governance",
      body: "Translate enterprise policy into enforceable controls across humans, applications and autonomous systems.",
    },
    {
      num: "Evidence",
      title: "Verifiable proof",
      body: "Create an attributable record of identity, authority, decision and consequential action.",
    },
    {
      num: "Cryptography",
      title: "Algorithm agility",
      body: "Design cryptographic dependencies so enterprises can evolve toward post-quantum algorithms without identity re-platforming.",
    },
    {
      num: "Ecosystem",
      title: "Integration-first",
      body: "Work with existing IdPs, SIEMs, applications, APIs, cloud platforms and security controls rather than replacing the entire stack.",
    },
  ],
} as const;

const PLATFORM_CLOSING = {
  eyebrow: "Book a Demo",
  headline:
    "See the fabric connect a login and an agent action in the same trace.",
} as const;

export const metadata = pageMetadata({
  key: "platform",
  path: "/platform/",
  title: "Platform",
  description:
    "One cryptographic core, four security planes. Veri5 authenticates customers, Identi5 governs workforce identity, Gatei5 enforces Zero Trust access and Agenti5 governs AI agents — all on the same algorithm-agile fabric.",
});

export default function PlatformPage() {
  return (
    <>
      <PageHero {...PLATFORM_HERO} />

      <PlaneArchitecture />

      <Chapters />

      <NumberedGrid {...PRIMITIVES} columns={3} />

      <FabricStack />

      <StatementBanner
        eyebrow="The Fidar thesis"
        headline="Every digital identity should be verifiable. Every permission should have a purpose. Every consequential action should be attributable."
        body="That is how trust moves from a security feature to foundational infrastructure."
      />

      <CoreOrbit />

      <PageClosing {...PLATFORM_CLOSING} secondary={null} />
    </>
  );
}
