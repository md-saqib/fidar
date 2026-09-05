import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import PlaneSwitch from "@/components/platform/PlaneSwitch";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  key: "veri5",
  path: "/platform/veri5/",
  title: "Veri5",
  description:
    "Phishing-resistant, post-quantum-ready customer authentication for banking and payments — built to reduce account takeover and authentication fraud without adding friction.",
});

/**
 * Veri5 — the authentication plane.
 *
 * Hero and close only for now; the body sections are being built one at a
 * time. Copy is the client's own, from the 3 Sep static site.
 */
export default function Veri5Page() {
  return (
    <>
      <PageHero
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Platform", href: "/platform" },
          { label: "Veri5" },
        ]}
        eyebrow="Veri5 · High-Assurance Authentication"
        headline="Is that a real customer?"
        sub="A phishing-resistant, post-quantum-ready authentication platform for banking and payments — built to reduce account takeover, credential compromise and authentication fraud without adding customer friction."
        ctas={[
          { label: "Book a Demo", href: "/book-a-demo", variant: "primary" },
          { label: "See the platform", href: "/platform", variant: "ghost" },
        ]}
      />

      <PlaneSwitch current="Veri5" />

      <PageClosing
        eyebrow="Book a Demo"
        headline="Establish trust in the customer, the device and the transaction — not a reusable secret."
      />
    </>
  );
}
