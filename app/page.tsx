import Hero from "@/components/home/Hero";
import Planes from "@/components/home/Planes";
import PageClosing from "@/components/PageClosing";
import { pageMetadata } from "@/lib/seo";

/**
 * The closing panel above the footer.
 *
 * Copy is the client's own, from the CTA layout they signed off on. The second
 * action is worded as they wrote it — "Explore architecture", not the
 * "Explore the architecture" that PageClosing falls back to elsewhere.
 */
const HOME_CLOSING = {
  eyebrow: "Trust by design",
  headline:
    "The enterprise is becoming autonomous. Make sure it remains trustworthy.",
  secondary: { label: "Explore architecture", href: "/platform" },
} as const;

export const metadata = pageMetadata({
  key: "home",
  path: "/",
  description:
    "Fidar connects human identity, high-assurance customer authentication, Zero Trust application access and AI agent governance through one cryptographic trust fabric.",
});

/**
 * The homepage, rebuilt section by section against the client's own content.
 *
 * Hero, then the four planes, then the closing panel. Everything that was here
 * before was written against a different source and has been removed rather
 * than left to contradict the new copy. Sections land here one at a time, in
 * order.
 *
 * The closing panel is the same component the interior routes end on, and it
 * follows the theme like they do. This page is therefore two surfaces, and
 * deliberately: the hero and the instrument are dark whatever the theme says —
 * one is graded footage, the other is additively blended light and needs a dark
 * room to be light in — and everything after them, the panel and the footer,
 * flips. In dark mode that reads as one continuous surface; in light mode it
 * reads as a dark opening into a paper close, which is the shape every interior
 * route already has. See the palette note in globals.css.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Planes />
      <PageClosing {...HOME_CLOSING} />
    </>
  );
}
