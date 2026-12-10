import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import Chapters from "@/components/platform/Chapters";
import CoreOrbit from "@/components/platform/CoreOrbit";
import FabricStack from "@/components/platform/FabricStack";
import PlaneArchitecture from "@/components/platform/PlaneArchitecture";
import PlatformHero from "@/components/platform/PlatformHero";
import StatementBanner from "@/components/platform/StatementBanner";
import { pageMetadata } from "@/lib/seo";


const PLATFORM_CLOSING = {
  eyebrow: "Book a Demo",
  headline: "See the fabric connect a login and an agent action in the same trace.",
} as const;

export const metadata = pageMetadata({
  key: "platform",
  path: "/platform/",
  title: "Platform",
  description:
    "One cryptographic core, four security planes. Veri5 authenticates customers, Identi5 governs workforce identity, Quanti5 enforces Zero Trust access and quantum-safe cryptography, and Agenti5 governs AI agents — all on the same algorithm-agile fabric.",
});

export default function PlatformPage() {
  return (
    <>
      <PlatformHero />

      <PlaneArchitecture />

      <Chapters />


      <FabricStack />

      <StatementBanner
        eyebrow="The Fidar thesis"
        headline={
          "Every digital identity should be verifiable.\nEvery permission should have a purpose.\nEvery consequential action should be attributable."
        }
        body="That is how trust moves from a security feature to foundational infrastructure."
        wide
      />

      <CoreOrbit />

      <PageClosing {...PLATFORM_CLOSING} secondary={null} />
    </>
  );
}
