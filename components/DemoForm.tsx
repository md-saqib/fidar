"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { CONTACT_EMAIL, submitDemo, type DemoRequest } from "@/lib/submitDemo";

const INTERESTS = [
  "Identi5 — Human Identity & Governance",
  "Agenti5 — Agentic Identity & Governance",
  "Authi5 — Phishing-Resistant Authentication",
  "The full trust fabric",
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

const EMPTY: DemoRequest = {
  name: "",
  email: "",
  company: "",
  role: "",
  interest: INTERESTS[0],
  message: "",
};

/**
 * Focus is drawn as a ring rather than a border swap, so the field does not
 * shift by a pixel when it gains focus, and the ring is tinted with the human
 * thread — this is the one form on the site a person fills in themselves.
 */
const field =
  "w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-faint focus:border-human/50 focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--human)_12%,transparent)]";
const label =
  "block font-mono text-[10px] uppercase tracking-[0.18em] text-faint transition-colors duration-300 group-focus-within/f:text-human";

/** A labelled field, with the focus colour shared by its label and its ring. */
function Field({
  id,
  label: text,
  children,
  className = "",
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`group/f ${className}`}>
      <label className={label} htmlFor={id}>
        {text}
      </label>
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

/**
 * The demo request form.
 *
 * Validation is the browser's own (`required`, `type="email"`) plus a check
 * that the work email is not obviously personal — the client asks for a work
 * address, and catching it here is kinder than a reply three days later.
 *
 * Submission goes through lib/submitDemo, which posts to a form endpoint when
 * one is configured and otherwise composes a prefilled mail. Either way the
 * user sees the same confirmation, so the page never depends on which path ran.
 *
 * The meter along the top edge fills as the form is completed. It is progress,
 * not validation — it never blocks or warns, it just tells the reader how much
 * of the form is left, which is the thing a long form is usually silent about.
 */
export default function DemoForm() {
  const [data, setData] = useState<DemoRequest>(EMPTY);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const set =
    (k: keyof DemoRequest) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setData((d) => ({ ...d, [k]: e.target.value }));

  // `interest` is excluded: it ships with a valid default, so counting it
  // would start the meter part-filled before anything had been typed
  const tracked = ["name", "email", "company", "role", "message"] as const;
  const filled = tracked.filter((k) => data[k].trim().length > 0).length;
  const progress = filled / tracked.length;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setState("sending");

    const res = await submitDemo(data);
    if (res.ok) {
      setState("sent");
      setData(EMPTY);
    } else {
      setState("idle");
      setError(res.error);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-canvas-2 p-6 lg:p-8">
      {/* the completion meter, on the card's top edge */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-line">
        <motion.span
          animate={{ scaleX: state === "sent" ? 1 : progress }}
          transition={{ duration: 0.6, ease: EASE }}
          className="block h-full origin-left"
          style={{
            background: "linear-gradient(90deg, var(--human), var(--agent))",
          }}
        />
      </div>

      <AnimatePresence mode="wait">
        {state === "sent" ? (
          <motion.div
            key="sent"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="py-8 text-center"
          >
            <span
              aria-hidden
              className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-verify"
            >
              {!reduced && (
                <span className="absolute inset-0 animate-ping-soft rounded-full bg-verify/30" />
              )}
              <svg viewBox="0 0 12 12" className="relative h-5 w-5" fill="none">
                <motion.path
                  d="M2 6.2 4.7 9 10 3.4"
                  stroke="var(--verify)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
                />
              </svg>
            </span>
            <h2 className="mt-5 font-display text-xl font-bold tracking-[-0.025em]">
              Request received
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-mute">
              We&apos;ll be in touch shortly to arrange your walkthrough. If you need us sooner,
              email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-human hover:underline">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setState("idle")}
              className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-faint transition-colors hover:text-ink"
            >
              Send another
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            // Guarded like every other entrance on the site. This is the one
            // element whose *visibility* depends on a JS animation finishing:
            // if it never runs, an unguarded `opacity: 0` leaves the whole
            // form present, focusable and completely invisible.
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            onSubmit={onSubmit}
            className="space-y-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Full name">
                <input
                  id="name"
                  required
                  autoComplete="name"
                  value={data.name}
                  onChange={set("name")}
                  placeholder="Jane Doe"
                  className={field}
                />
              </Field>
              <Field id="email" label="Work email">
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={data.email}
                  onChange={set("email")}
                  placeholder="jane@company.com"
                  className={field}
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="company" label="Company">
                <input
                  id="company"
                  autoComplete="organization"
                  value={data.company}
                  onChange={set("company")}
                  placeholder="Company name"
                  className={field}
                />
              </Field>
              <Field id="role" label="Role">
                <input
                  id="role"
                  autoComplete="organization-title"
                  value={data.role}
                  onChange={set("role")}
                  placeholder="e.g. CISO, IAM Lead"
                  className={field}
                />
              </Field>
            </div>

            <Field id="interest" label="I'm interested in">
              <select
                id="interest"
                value={data.interest}
                onChange={set("interest")}
                className={field}
              >
                {INTERESTS.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="message" label="What are you trying to solve?">
              <textarea
                id="message"
                rows={4}
                value={data.message}
                onChange={set("message")}
                placeholder="Tell us about your use case..."
                className={`resize-y ${field}`}
              />
            </Field>

            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-sm text-danger"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={state === "sending"}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-canvas transition-opacity disabled:opacity-50"
            >
              {/* the thread wash sweeps across on hover, under the label */}
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                style={{
                  background:
                    "linear-gradient(90deg, var(--human), var(--agent))",
                }}
              />
              <span className="relative z-10">
                {state === "sending" ? "Sending…" : "Book a Demo"}
              </span>
              <span
                aria-hidden
                className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
