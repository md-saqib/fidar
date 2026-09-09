import DemoForm from "@/components/DemoForm";
import DemoAside from "@/components/DemoAside";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/motion/Reveal";
import { Shell } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";

const DEMO_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Book a Demo" }],
  eyebrow: "Book a Demo",
  headline: "See the trust fabric in action.",
  sub: "Tell us a little about your enterprise and we'll set up a walkthrough of Identi5, Agenti5 and Authi5 — tailored to your industry and stack.",
};

export const metadata = pageMetadata({
  key: "book-a-demo",
  path: "/book-a-demo/",
  title: "Book a Demo",
  description:
    "See the trust fabric in action. Tell us about your enterprise and we'll set up a walkthrough of Identi5, Agenti5 and Authi5 — tailored to your industry and stack.",
});

export default function BookADemoPage() {
  return (
    <>
      <PageHero {...DEMO_HERO} />

      <section className="relative overflow-hidden py-16 lg:py-24">
        <Shell>
          <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <Reveal>
              <DemoForm />
            </Reveal>

            {/* the aside is a client component in its own right — it carries
                the depth surfaces and the staged "what happens next" rail */}
            <DemoAside />
          </div>
        </Shell>
      </section>
    </>
  );
}
