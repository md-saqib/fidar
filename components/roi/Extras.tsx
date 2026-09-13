"use client";

import { CONTACT_EMAIL } from "@/lib/site";

const CHANNELS = [
  { title: "Mobile Banking", before: "Password + SMS OTP / push notification", after: "Biometric passkey tap — no password, no OTP", threats: "OTP phishing, password reuse, friction" },
  { title: "Internet Banking", before: "Password + OTP / security questions", after: "Device-bound passkey — seamless, instant", threats: "Credential theft, helpdesk overload" },
  { title: "Call Centre (Inbound)", before: "PIN + knowledge-based questions", after: "Silent biometric verification in background", threats: "Social engineering, agent inconsistency" },
  { title: "Call Centre (Outbound / Sales)", before: "No verification — customer can't verify agent", after: "Mutual authentication — bank proves identity", threats: "Fake sales call fraud, impersonation" },
  { title: "ATM", before: "Card + PIN", after: "Phone biometric — cardless, PIN-less", threats: "Card skimming, PIN theft, card dependency" },
  { title: "3DS / Online Payments", before: "OTP redirect / static password challenge", after: "Silent device-bound SCA — frictionless", threats: "Checkout abandonment, OTP interception" },
];

const METHOD = [
  {
    term: "Fraud losses",
    body: "Javelin Strategy 2025 and FBI IC3 2024 for account takeover and phishing; Pindrop 2024 and the Sift Fraud Index for skimming; Forrester 2024 for investigation and remediation; Sift Q3 2024 for chargeback economics.",
  },
  {
    term: "Operations",
    body: "Gartner Authentication Market Analysis 2024 for platform consolidation; Forrester Customer Experience Survey 2024 for password resets; COPC Center Operations Benchmarking 2024 for authentication support calls.",
  },
  {
    term: "Friction and leakage",
    body: "PPRO Group and Germain UX 2025 for 3DS abandonment; COPC Contact Center Analytics 2024 for handle time; global telecom pricing benchmarks for SMS; Javelin 2025 for post-fraud churn.",
  },
  { term: "Card lifecycle", body: "Published pricing from PCI-DSS certified personalisation bureaux, 2024." },
];

const RAMP = ["var(--brand-1)", "var(--brand-2)", "var(--brand-3)", "var(--brand-4)", "var(--brand-5)", "var(--brand-3)"];

export function Channels() {
  return (
    <section className="roi-break">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">One platform · six channels</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.035em] lg:text-3xl">What Fidar eliminates per channel</h2>
        </div>
        <p className="text-sm text-mute">One platform. Six channels. Zero passwords.</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((c, i) => (
          <article key={c.title} className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 p-5 transition-colors duration-500 hover:border-line-2">
            <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${RAMP[i]}, transparent)` }} />
            <h3 className="font-display text-base font-bold tracking-[-0.02em]">{c.title}</h3>

            <div className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-3 text-[13px] leading-snug">
              <span className="mt-0.5 rounded-md border border-line px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-faint">Before</span>
              <p className="text-mute line-through decoration-danger/50">{c.before}</p>
              <span className="mt-0.5 rounded-md px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-white" style={{ background: RAMP[i] }}>
                After
              </span>
              <p className="font-medium text-ink">{c.after}</p>
            </div>

            <div className="mt-auto pt-5">
              <div className="rounded-xl bg-panel px-3.5 py-3">
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-verify">✓ Threats eliminated</p>
                <p className="mt-1 text-xs text-ink">{c.threats}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function WorkshopCta() {
  return (
    <section className="on-stage relative overflow-hidden rounded-3xl border border-line p-6 lg:p-10">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 120% at 100% 0%, color-mix(in srgb, var(--brand-5) 35%, transparent), transparent 70%), radial-gradient(60% 120% at 0% 100%, color-mix(in srgb, var(--brand-1) 30%, transparent), transparent 70%)",
        }}
      />
      <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.035em] text-ink lg:text-3xl">Run this model on your real numbers.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute lg:text-base">
            During a proof of concept we rebuild it with your fraud ledger, helpdesk tickets, contact-centre handle times and card issuance costs —
            not industry averages. Most institutions find their exposure sits above the benchmark, not below it.
          </p>
        </div>
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("ROI model — request a workshop")}`}
          className="roi-noprint btn-brand inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-medium"
        >
          Request a costing workshop <span aria-hidden>→</span>
        </a>
      </div>
    </section>
  );
}

export function Method() {
  return (
    <section className="grid gap-6 border-t border-line pt-8 lg:grid-cols-[16rem_1fr] lg:gap-12">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Sources and method</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mt-3 inline-block text-sm text-mute underline-offset-4 hover:text-ink hover:underline">
          {CONTACT_EMAIL}
        </a>
      </div>
      <div>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {METHOD.map((m) => (
            <div key={m.term}>
              <dt className="text-sm font-semibold text-ink">{m.term}</dt>
              <dd className="mt-1 text-xs leading-relaxed text-mute">{m.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 rounded-xl border border-line bg-panel p-4 text-xs leading-relaxed text-mute">
          Regional multipliers are calibrated against published fraud indices, labour costs, telecom pricing and card issuance economics. The 100%
          fraud reduction applied to enrolled customers reflects full passwordless coverage of the authentication channels above. Real exposure varies
          widely between institutions, which is why every rate in this model is editable.
        </p>
      </div>
    </section>
  );
}
