import Chapters from "@/components/platform/Chapters";
import FabricStack from "@/components/platform/FabricStack";
import CoreOrbit from "@/components/platform/CoreOrbit";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";

const PLATFORM_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Platform" }],
  eyebrow: "The Fidar Platform",
  headline: "One cryptographic core. Two platforms.",
  sub: "Fidar is built from a single cryptographic identity core — algorithm-agile, non-forgeable, and equally at home issuing an identity to a person or an AI agent. Identi5 and Agenti5 are two applications of that same core.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "Visit the Trust Center", href: "/trust-center", variant: "ghost" as const },
  ],
};

const PLATFORM_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "See the fabric connect a login and an agent action in the same trace.",
} as const;

export const metadata = pageMetadata({
  key: "platform",
  path: "/platform/",
  title: "Platform",
  description:
    "One cryptographic core, two platforms. Identi5 governs human identity, Agenti5 governs AI agents, and Authi5 delivers phishing-resistant authentication — all on the same algorithm-agile fabric.",
});

export default function PlatformPage() {
  return (
    <>
      <PageHero {...PLATFORM_HERO} />

      {/* Pinned: the six links stack into one fabric as you scroll. The
          homepage already walks a request along this chain as a running trace,
          so this says the other half of the claim — that the six are layers of
          one object, not six products. */}
      <FabricStack />

      <Chapters />

      {/* Pinned: the core holds while its three properties are read, each
          docking a ring as it arrives. */}
      <CoreOrbit />

      {/* no second way out here: the default one is the architecture overview,
          which is this page */}
      <PageClosing {...PLATFORM_CLOSING} secondary={null} />
    </>
  );
}
