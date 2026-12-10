"use client";

import { motion, useReducedMotion } from "motion/react";
import DepthCard from "../motion/DepthCard";
import Reveal from "../motion/Reveal";
import SplitText from "../motion/SplitText";
import { Eyebrow, Shell } from "../ui";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEAD = {
  eyebrow: "Two planes · one product",
  headline: "Who gets in, and how safely \nthe connection is protected.",
  lead: "Quanti5 decides access per user, device and request. It also inventories the cryptography under every connection it governs and every service on your network, so you can prove which ones are quantum-safe.",
} as const;

const PLANES = [
  {
    tag: "Plane 1 · SSO and Zero Trust access",
    title: "One sign-on, one trusted front door",
    body: "Identity, device posture and policy checked before any application is reached.",
    accent: "var(--human)",
    items: [
      "Zero Trust access gateway with backends hidden from the network",
      "Unified SSO with MFA and step-up: SAML, OIDC, Kerberos, header/JWT",
      "SSO for legacy apps by credential injection, with no code change",
      "Passwordless RDP and clientless RDP/SSH in the browser",
      "Context-aware policy: who, what device, where, when",
      "Continuous device trust that ends sessions on posture failure",
      "Third-party and vendor access",
      "Session visibility, recording and audit",
    ],
  },
  {
    tag: "Plane 2 · Quantum-safe cryptography",
    title: "Find it, assess it, move it",
    body: "Built for UAE Decree-Law No. 8 of 2023, CBUAE expectations and NIST's post-quantum standards.",
    accent: "var(--agent)",
    items: [
      "Passive discovery from port mirrors, SPAN, VLAN trunks and cloud mirrors",
      "Active probes for TLS, SSH and IKEv2/IPsec, including ML-KEM hybrids",
      "Certificates, AD CS and key vaults, without extracting any key",
      "Readiness per service: ready, capable, vulnerable, legacy",
      "Prioritised gaps, owners and a CycloneDX CBOM",
      "Enforcement: block quantum-vulnerable services or upgrade them through a hybrid PQC tunnel",
    ],
  },
] as const;

export default function TwoPlanes() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-line py-20 lg:py-28">
      <Shell>
        <Reveal className="max-w-3xl">
          <Eyebrow>{HEAD.eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-display type-head">
            <SplitText text={HEAD.headline} />
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute lg:text-lg">{HEAD.lead}</p>
        </Reveal>

        <div className="mt-12 grid gap-3 lg:grid-cols-2 lg:gap-4" style={{ perspective: "1400px" }}>
          {PLANES.map((plane, i) => (
            <motion.div
              key={plane.tag}
              initial={reduced ? false : { opacity: 0, y: 40, rotateX: -12 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.09, ease: EASE }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <DepthCard
                glow={plane.accent}
                intensity={4}
                lift={10}
                className="h-full overflow-hidden rounded-2xl border border-line bg-canvas-2 p-6 transition-colors duration-500 hover:border-line-2 lg:p-7"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-6 lg:-inset-7"
                  style={{
                    background: `radial-gradient(28rem 18rem at ${i === 0 ? "0% 0%" : "100% 0%"}, color-mix(in srgb, ${plane.accent} var(--wash-2), transparent), transparent 70%)`,
                  }}
                />

                <div data-depth className="relative">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: plane.accent }}>
                    {plane.tag}
                  </span>
                  <h3 className="mt-5 font-display text-xl leading-snug tracking-[-0.025em] lg:text-2xl">{plane.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-mute">{plane.body}</p>

                  <ul className="mt-7 space-y-2 border-t border-line pt-6">
                    {plane.items.map((item, j) => (
                      <motion.li
                        key={item}
                        initial={reduced ? false : { opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 0.5, delay: 0.2 + j * 0.05, ease: EASE }}
                        className="flex gap-2.5 text-[13px] leading-relaxed text-mute"
                      >
                        <span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full" style={{ background: plane.accent }} />
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </DepthCard>
            </motion.div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
