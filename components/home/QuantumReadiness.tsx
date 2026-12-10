"use client";

import Reveal from "../motion/Reveal";
import SplitText, { LineReveal } from "../motion/SplitText";
import { Button, Eyebrow, Shell } from "../ui";

const HEAD = {
  eyebrow: "Quantum readiness",
  line1: "Know where your cryptography is",
  line2: "before the regulator asks.",
  description:
    "Quanti5 inventories every algorithm, certificate and key across the network, ranks quantum exposure, and enforces the move to NIST's post-quantum algorithms, from the same console that governs access.",
};

export default function QuantumReadiness() {
  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(50rem 30rem at 85% 20%, color-mix(in srgb, var(--brand-2) var(--wash-2), transparent), transparent 66%)",
        }}
      />

      <Shell className="relative">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-10 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-16">
          <div>
            <Reveal mode="fade">
              <Eyebrow>{HEAD.eyebrow}</Eyebrow>
            </Reveal>
            <h2 className="mt-5 font-display type-head">
              <span className="block">
                <SplitText text={HEAD.line1} />
              </span>
              <span className="block">
                <LineReveal text={HEAD.line2} delay={0.15} className="brand-text" />
              </span>
            </h2>
          </div>

          <div className="lg:pb-2">
            <Reveal delay={200}>
              <p className="max-w-xl text-sm leading-relaxed text-mute lg:text-base">{HEAD.description}</p>
            </Reveal>
            <Reveal delay={300} className="mt-7">
              <Button href="/platform/quanti5" variant="ghost">
                See Quanti5
              </Button>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}
