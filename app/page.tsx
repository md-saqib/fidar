import Hero from "@/components/home/Hero";
import Planes from "@/components/home/Planes";
import PlanesIntro from "@/components/home/PlanesIntro";
import QuantumReadiness from "@/components/home/QuantumReadiness";
import ProofChain from "@/components/home/ProofChain";
import TrustGap from "@/components/home/TrustGap";
import PageClosing from "@/components/PageClosing";
import FlowRail from "@/components/platform/FlowRail";
import { pageMetadata } from "@/lib/seo";

const HOME_CLOSING = {
  eyebrow: "Trust by design",
  headline: "The enterprise is becoming autonomous. Make sure it remains trustworthy.",
  secondary: { label: "Explore architecture", href: "/platform" },
} as const;

const LIFECYCLE = {
  eyebrow: "From login to action",
  headline: "Identity no longer stops \nat people.",
  lead: "The modern enterprise is powered by customers, employees, devices, workloads and autonomous AI. Fidar establishes trust before access, during interaction and at the moment of action.",
  steps: [
    { label: "Discover", note: "Find every actor — including the ones nobody registered." },
    { label: "Identify", note: "Give each one a cryptographic identity of its own." },
    { label: "Authenticate", note: "Establish that it is what it claims to be." },
    { label: "Authorize", note: "Decide what it may do, in this context, right now." },
    { label: "Govern", note: "Hold it to policy for as long as it is acting." },
    { label: "Prove", note: "Leave an attributable record of what it did." },
  ],
} as const;

export const metadata = pageMetadata({
  key: "home",
  path: "/",
  description:
    "Fidar connects human identity, high-assurance customer authentication, Zero Trust and quantum-safe application access, and AI agent governance through one cryptographic trust fabric.",
});

export default function HomePage() {
  return (
    <>
      <Hero />

      <TrustGap />

      <PlanesIntro />

      <Planes />

      <QuantumReadiness />

      <FlowRail {...LIFECYCLE} />

      <ProofChain />

      <PageClosing {...HOME_CLOSING} />
    </>
  );
}
