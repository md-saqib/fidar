import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import StatementBanner from "@/components/platform/StatementBanner";
import CompareStage from "@/components/why/CompareStage";
import DesignFailure from "@/components/why/DesignFailure";
import SixShifts from "@/components/why/SixShifts";
import { pageMetadata } from "@/lib/seo";

const WHY_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Why Fidar" }],
  eyebrow: "Why Fidar",
  headline: "Security should not be a collection of silos.",
  sub: "The trust problem now spans people, customers, devices, machines and autonomous AI. Fidar connects identity, authentication, access and action accountability through one cryptographic trust fabric.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "See the architecture", href: "/platform", variant: "ghost" as const },
  ],
};

const ADVANTAGE = {
  eyebrow: "The Fidar advantage",
  headline: "What changes on the balance sheet, not just in the architecture.",
  items: [
    {
      num: "Risk",
      title: "Reduce fraud risk",
      body: "Stolen credentials become worthless. When data is breached, attackers gain nothing actionable — customers stay protected by design.",
    },
    {
      num: "Experience",
      title: "Eliminate friction",
      body: "Passwordless journeys improve security and convenience at once. Users never notice the protection — they just notice it works.",
    },
    {
      num: "Compliance",
      title: "Meet the mandates",
      body: "Central bank, PSD2, SCA, 3DS 2.0, FIDO2 and NIST requirements met from one integrated platform, not a patchwork of integrations.",
    },
    {
      num: "Cost",
      title: "Optimise fraud cost",
      body: "Lower fraud losses, lower operational overhead, and no OTP infrastructure left to run.",
    },
    {
      num: "Revenue",
      title: "Drive conversions",
      body: "Streamlined journeys lower abandonment and lift revenue across every digital and physical banking channel.",
    },
    {
      num: "Position",
      title: "First-mover advantage",
      body: "Backed by the UAE Cyber Security Council and protected by 71 USPTO patents — sovereign positioning in a category still being defined.",
    },
  ],
} as const;

const WHY_CLOSING = {
  eyebrow: "Trust by design",
  headline: "See the fabric handle a customer login, a workforce session and an agent action side by side.",
} as const;

export const metadata = pageMetadata({
  key: "why-fidar",
  path: "/why-fidar/",
  title: "Why Fidar",
  description:
    "Security should not be a collection of silos. Fidar connects identity, authentication, access and action accountability for people, customers and AI agents through one cryptographic trust fabric.",
});

export default function WhyFidarPage() {
  return (
    <>
      <PageHero {...WHY_HERO} />

      <DesignFailure />

      <CompareStage />

      <SixShifts />

      <NumberedGrid {...ADVANTAGE} columns={3} className="bg-canvas-2" />

      <StatementBanner
        eyebrow="Trust you can prove"
        headline="Every identity known. Every permission with a purpose. Every consequential action attributable."
        body="Trust should never be assumed. Fidar turns it from a claim on a slide into evidence you can hand to a regulator."
        cta={{ label: "Visit the Trust Center", href: "/trust-center" }}
      />

      <PageClosing {...WHY_CLOSING} />
    </>
  );
}
