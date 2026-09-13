import PageClosing from "@/components/PageClosing";
import ChainOfTrust from "@/components/why/ChainOfTrust";
import FirstPrinciples from "@/components/why/FirstPrinciples";
import Founders from "@/components/why/Founders";
import ThreeShifts from "@/components/why/ThreeShifts";
import WhyHero from "@/components/why/WhyHero";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "why-fidar",
  path: "/why-fidar/",
  title: "Why Fidar",
  description:
    "The future cannot run on yesterday’s trust architecture. Fidar builds a cryptographic trust fabric where every identity is verifiable, every action is governed and trust is continuously proven.",
});

export default function WhyFidarPage() {
  return (
    <>
      <WhyHero />

      <FirstPrinciples />

      <ThreeShifts />

      <ChainOfTrust />

      <Founders />

      <PageClosing
        headline="Do not secure the future with yesterday’s foundations."
        lead="Trust every identity. Govern every action."
        secondary={null}
      />
    </>
  );
}
