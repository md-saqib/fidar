import Chapters from "@/components/platform/Chapters";
import FabricStack from "@/components/platform/FabricStack";
import CoreOrbit from "@/components/platform/CoreOrbit";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import { PLATFORM_CLOSING, PLATFORM_HERO } from "@/content/platform";
import { pageMetadata } from "@/lib/seo";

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
