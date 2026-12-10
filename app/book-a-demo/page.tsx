import DemoForm from "@/components/DemoForm";
import DemoAside from "@/components/DemoAside";
import PageHero from "@/components/PageHero";
import DemoAgenda from "@/components/hero/DemoAgenda";
import Reveal from "@/components/motion/Reveal";
import { Shell } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";

const DEMO_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Book a Demo" }],
  eyebrow: "Book a Demo",
  headline: "See the trust fabric",
  accent: "in action.",
  sub: "Tell us a little about your enterprise and we'll set up a walkthrough of Veri5, Identi5, Quanti5 and Agenti5 — tailored to your industry and stack.",
};

export const metadata = pageMetadata({
  key: "book-a-demo",
  path: "/book-a-demo/",
  title: "Book a Demo",
  description:
    "See the trust fabric in action. Tell us about your enterprise and we'll set up a walkthrough of Veri5, Identi5, Quanti5 and Agenti5 — tailored to your industry and stack.",
});

export default function BookADemoPage() {
  return (
    <>
      <PageHero {...DEMO_HERO} visual={<DemoAgenda />} compact />

      <section className="relative overflow-hidden py-16 lg:py-24">
        <Shell>
          <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <Reveal>
              <DemoForm />
            </Reveal>

            <DemoAside />
          </div>
        </Shell>
      </section>
    </>
  );
}
