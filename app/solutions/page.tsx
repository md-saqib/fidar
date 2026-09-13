import PageClosing from "@/components/PageClosing";
import PageHero from "@/components/PageHero";
import EntryMap from "@/components/hero/EntryMap";
import AttackVectors from "@/components/solutions/AttackVectors";
import BankingJourneys from "@/components/solutions/BankingJourneys";
import EntryPoints from "@/components/solutions/EntryPoints";
import Industries from "@/components/solutions/Industries";
import { pageMetadata } from "@/lib/seo";

const SOLUTIONS_HERO = {
  breadcrumb: [{ label: "Home", href: "/" }, { label: "Solutions" }],
  eyebrow: "Solutions",
  headline: "Trust problems.",
  accent: "Purpose-built answers.",
  sub: "Fidar creates different entry points into one architecture — so banks, enterprises and AI teams can solve the problem they have today without creating another isolated stack.",
  ctas: [
    { label: "Book a Demo", href: "/book-a-demo", variant: "primary" as const },
    { label: "Banking use cases", href: "#banking", variant: "ghost" as const },
  ],
};

const SOLUTIONS_CLOSING = {
  eyebrow: "Where is your trust problem?",
  headline: "Tell us where trust is breaking down. We'll show you the right Fidar entry point.",
} as const;

export const metadata = pageMetadata({
  key: "solutions",
  path: "/solutions/",
  title: "Solutions",
  description:
    "Account takeover, digital banking, 3DS payments, cardless ATMs, contact centers, workforce governance, legacy Zero Trust and AI agents — different entry points into one cryptographic trust fabric.",
});

export default function SolutionsPage() {
  return (
    <>
      <PageHero {...SOLUTIONS_HERO} visual={<EntryMap />} />

      <EntryPoints />

      <BankingJourneys />

      <AttackVectors />

      <Industries />

      <PageClosing {...SOLUTIONS_CLOSING} />
    </>
  );
}
