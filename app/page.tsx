import Hero from "@/components/home/Hero";
import Planes from "@/components/home/Planes";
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
 * Hero, then the four planes. Everything that was here before was written
 * against a different source and has been removed rather than left to
 * contradict the new copy. Sections land here one at a time, in order.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Planes />
    </>
  );
}
