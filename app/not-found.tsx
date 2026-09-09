import type { Metadata } from "next";
import Link from "next/link";
import NotFoundArt from "@/components/NotFound";
import { NAV_LINKS } from "@/lib/site";
import { Button, Eyebrow, Shell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page could not be verified. It may have moved, or never existed.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-svh flex-col justify-center overflow-hidden py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(52rem 30rem at 70% 0%, var(--human-soft), transparent 62%), radial-gradient(40rem 26rem at 6% 90%, var(--agent-soft), transparent 60%)",
        }}
      />

      <NotFoundArt />

      <Shell className="relative">
        <div className="max-w-2xl">
          <Eyebrow>Error 404</Eyebrow>

          <h1 className="mt-5 font-display font-bold leading-[1.02] tracking-[-0.035em] text-(length:--text-display)">
            This route could not be <span className="thread-text">verified.</span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-relaxed text-mute lg:text-base">
            The address you followed does not resolve to anything we can attest to. It may have
            moved, or it may never have existed — either way, nothing here is going to prove
            otherwise.
          </p>

          <dl className="mt-9 max-w-md overflow-hidden rounded-2xl border border-line bg-canvas-2 font-mono text-[11px]">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <dt className="uppercase tracking-[0.18em] text-faint">Resolve</dt>
              <dd className="text-mute">no matching route</dd>
            </div>
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <dt className="uppercase tracking-[0.18em] text-faint">Attestation</dt>
              <dd className="text-mute">absent</dd>
            </div>
            <div className="flex items-center justify-between px-5 py-3">
              <dt className="uppercase tracking-[0.18em] text-faint">Decision</dt>
              <dd className="uppercase tracking-[0.18em] text-danger">Denied</dd>
            </div>
          </dl>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button href="/">Back to home</Button>
            <Button href="/book-a-demo" variant="ghost">
              Book a Demo
            </Button>
          </div>

          <nav aria-label="Site" className="mt-12 border-t border-line pt-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
              Or try one of these
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-mute transition-colors hover:text-ink"
                  >
                    <span className="relative">
                      {l.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-ink transition-all duration-300 group-hover:w-full" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Shell>
    </section>
  );
}
