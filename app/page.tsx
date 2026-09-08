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
 * The closing panel is the same component the interior routes end on, but on
 * the dark stage rather than on paper. The whole bottom of this page is dark —
 * the planes above it, the footer below — and dropping the paper version in
 * between would put a lit white band across the one stretch of the site that
 * reads as one surface. `on-stage` re-points its tokens rather than restyling
 * it: the panel's own tint is mixed against `--canvas-2`, so it follows the
 * surface to the stage and comes out a lifted violet-black with the same ramp
 * bloom, and the ghost button's border and ink follow with it. See the palette
 * in globals.css.
 *
 * `data-dark-stage` for the same reason the planes and the footer carry it —
 * the header re-themes itself while it is over any of them.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Planes />
      <div className="on-stage" data-dark-stage>
        <PageClosing {...HOME_CLOSING} />
      </div>
    </>
  );
}
