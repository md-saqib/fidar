import Hero from "@/components/home/Hero";
import Planes from "@/components/home/Planes";
import PageClosing from "@/components/PageClosing";
import { HOME_CLOSING } from "@/content/home";
import { pageMetadata } from "@/lib/seo";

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
