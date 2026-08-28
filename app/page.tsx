import Chain from "@/components/home/Chain";
import ClosingCTA from "@/components/home/ClosingCTA";
import Hero from "@/components/home/Hero";
import Ledger from "@/components/home/Ledger";
import Platforms from "@/components/home/Platforms";
import Shift from "@/components/home/Shift";
import Solutions from "@/components/home/Solutions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "home",
  path: "/",
  description:
    "Fidar connects human identity, phishing-resistant authentication and AI agent governance in one cryptographic trust fabric — built for banks and the agentic enterprise.",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Shift />
      <Platforms />
      <Chain />
      <Solutions />
      <Ledger />
      <ClosingCTA />
    </>
  );
}
