import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "identi5",
  path: "/platform/identi5/",
  title: "Identi5",
  description:
    "A unified IAM and identity governance layer for workforce access — SSO, phishing-resistant MFA, lifecycle, provisioning, access reviews and policy-driven governance.",
});

/**
 * Identi5 — the identity plane.
 *
 * Hero and close only for now; the body sections are being built one at a
 * time. Copy is the client's own, from the 3 Sep static site.
 */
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

      <PlaneSwitch current="Identi5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Bring approvals, entitlements and certifications into one identity operating model."
      />
    </>
  );
}
