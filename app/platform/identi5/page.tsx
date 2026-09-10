import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import ProductShowcase from "@/components/platform/ProductShowcase";
import StatementBanner from "@/components/platform/StatementBanner";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "identi5",
  path: "/platform/identi5/",
  title: "Identi5",
  description:
    "A unified IAM and identity governance layer for workforce access — SSO, phishing-resistant MFA, lifecycle, provisioning, access reviews and policy-driven governance.",
});

const CONTROL_PLANE = {
  eyebrow: "Identity & access management",
  headline: "One control plane for workforce identity.",
  stages: [
    {
      tag: "SSO",
      title: "SSO & IdP",
      body: "Centralize authentication across enterprise applications and reduce fragmented identity journeys — one place a workforce identity is established, rather than one per application.",
    },
    {
      tag: "MFA",
      title: "Phishing-resistant MFA",
      body: "Apply stronger authentication where risk, policy or application sensitivity requires it, rather than applying the same friction everywhere and calling it a standard.",
    },
    {
      tag: "LIFECYCLE",
      title: "Identity lifecycle",
      body: "Automate joiner, mover and leaver processes with policy-based provisioning and deprovisioning — so access arrives with the role and leaves with it.",
    },
    {
      tag: "REVIEWS",
      title: "Certification & revocation",
      body: "Revalidate access against role, risk, usage and ownership. A review that cannot take an entitlement away is a report, not a control.",
    },
  ],
} as const;

const GOVERNANCE = {
  eyebrow: "Identity Governance & Administration",
  headline: "From “who has access?” to “why do they have it?”",
  lead: "Bring approvals, entitlements, certifications and continuous review into the same identity operating model.",
  items: [
    {
      num: "01",
      title: "Access requests",
      body: "Structured request and approval workflows for applications, roles and entitlements.",
    },
    {
      num: "02",
      title: "Continuous reviews",
      body: "Revalidate access based on role, risk, usage, ownership and business context.",
    },
    {
      num: "03",
      title: "Segregation of duties",
      body: "Detect and prevent toxic access combinations before they become control failures.",
    },
  ],
} as const;

const OPERATING_MODEL = {
  eyebrow: "One operating model",
  headline: "Identity that keeps its own record.",
  items: [
    {
      num: "Lifecycle",
      title: "Joiner, mover, leaver",
      body: "Provisioning and deprovisioning driven by the role a person actually holds, not by a ticket someone remembered to raise.",
    },
    {
      num: "Approvals",
      title: "Entitlements with a reason",
      body: "Every grant carries the policy and the approval that produced it, so a review has something to review against.",
    },
    {
      num: "Elevation",
      title: "Privileged access",
      body: "Elevated rights treated as a state with an expiry rather than a permanent property of an account.",
    },
    {
      num: "Non-employees",
      title: "Vendors and contractors",
      body: "Non-employee identities governed on the same plane, with the time bounds their engagements already have.",
    },
    {
      num: "Audit",
      title: "Audit-ready evidence",
      body: "Approvals, certifications and revocations recorded as they happen, rather than reconstructed at audit.",
    },
    {
      num: "Ecosystem",
      title: "Integration-first",
      body: "Work with the IdPs, HR systems, applications and SIEMs already in place instead of replacing the stack around them.",
    },
  ],
} as const;

export default function Identi5Page() {
  return (
    <>
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Identi5" },
        ]}
        eyebrow="Identi5 · Human Identity & Governance"
        headline="Know who has access. Govern why."
        sub="A unified IAM and identity governance layer for workforce access — spanning SSO, phishing-resistant MFA, lifecycle, provisioning, access reviews and policy-driven governance."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <ProductShowcase figure="identi5" {...CONTROL_PLANE} />

      <NumberedGrid {...GOVERNANCE} columns={3} />

      <NumberedGrid {...OPERATING_MODEL} columns={3} className="bg-canvas-2" />

      <StatementBanner
        eyebrow="Cryptographic agility"
        headline="Identity architecture that can evolve with cryptography."
        body="Identi5 is designed around algorithm agility, so the enterprise can move toward post-quantum cryptographic standards without rebuilding the identity layer from scratch."
        cta={{ label: "Visit the Trust Center", href: "/trust-center" }}
      />

      <PlaneSwitch current="Identi5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Bring approvals, entitlements and certifications into one identity operating model."
      />
    </>
  );
}
