import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "gatei5",
  path: "/platform/gatei5/",
  title: "Gatei5",
  description:
    "Zero Trust runtime access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted.",
});

/**
 * Gatei5 — the access plane.
 *
 * Hero and close only for now; the body sections are being built one at a
 * time. Copy is the client's own, from the 3 Sep static site.
 */
export default function Gatei5Page() {
  return (
    <>
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Gatei5" },
        ]}
        eyebrow="Gatei5 · Zero Trust Access"
        headline="One trusted front door for every application."
        sub="Runtime access enforcement for modern, cloud, legacy and OT environments — verifying identity, device posture and policy before access is granted."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <PlaneSwitch current="Gatei5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Secure web, SaaS, legacy, RDP, SSH and OT access — without touching application code."
      />
    </>
  );
}
