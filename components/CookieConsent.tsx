"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CONSENT,
  applyConsent,
  clearOptionalCookies,
  gpcOn,
  readConsent,
  resetConsent,
  writeConsent,
  type Category,
  type Choices,
} from "@/lib/consent";
import { useCurtainLifted } from "@/lib/curtain";
import { setScrollLocked } from "@/lib/lenis";
import { Eyebrow } from "./ui";

type Item = { name: string; provider: string; purpose: string; type: string; duration: string };

const CATEGORIES: { id: "necessary" | Category; title: string; desc: string; items: Item[] }[] = [
  {
    id: "necessary",
    title: "Necessary",
    desc: "Remembers your cookie choices so we can respect them, and your light or dark theme if you choose one. This storage is always on and is not used for analytics or tracking.",
    items: [
      { name: "fidar_consent", provider: "Fidar", purpose: "Stores your cookie choices and the policy version you saw.", type: "First-party cookie", duration: "6 months" },
      { name: "fidar-theme", provider: "Fidar", purpose: "Remembers your selected light or dark theme.", type: "Local storage", duration: "Until cleared or changed" },
    ],
  },
  {
    id: "analytics",
    title: "Analytics",
    desc: "Google Analytics 4 helps us understand visits, navigation and engagement. Google Signals and advertising features are turned off.",
    items: [
      { name: "_ga", provider: "Google", purpose: "Distinguishes browsers for analytics.", type: "First-party cookie", duration: "Up to 2 years" },
      { name: "_ga_<ID>", provider: "Google", purpose: "Maintains analytics session state.", type: "First-party cookie", duration: "Up to 2 years" },
    ],
  },
  {
    id: "experience",
    title: "Experience measurement",
    desc: "Microsoft Clarity provides heatmaps and session recordings of how pages are used, so we can improve usability. Clarity is set up to mask what you type into forms and is not permitted to share data with Microsoft Advertising.",
    items: [
      { name: "_clck", provider: "Microsoft", purpose: "Associates visits with a pseudonymous browser identifier.", type: "First-party cookie", duration: "Up to 1 year" },
      { name: "_clsk", provider: "Microsoft", purpose: "Connects page views into a session recording.", type: "First-party cookie", duration: "Up to 1 day" },
    ],
  },
];

const ALL: Choices = { analytics: true, experience: true };
const NONE: Choices = { analytics: false, experience: false };

const BTN =
  "inline-flex items-center justify-center rounded-xl border border-line-2 px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-300 hover:border-ink/50 hover:bg-panel-2";
const LINK = "text-ink underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-ink";

export default function CookieConsent() {
  const lifted = useCurtainLifted();
  const [banner, setBanner] = useState(false);
  const [panel, setPanel] = useState(false);

  const decide = useCallback((choices: Choices) => {
    const c = writeConsent(choices);
    setPanel(false);
    setBanner(false);
    applyConsent(c);
  }, []);

  useEffect(() => {
    const c = readConsent();
    if (c) applyConsent(c);
    else {
      clearOptionalCookies();
      setBanner(true);
    }

    window.FidarConsent = {
      open: () => setPanel(true),
      get: readConsent,
      reset: () => {
        resetConsent();
        setBanner(true);
      },
      config: CONSENT,
    };

    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element | null)?.closest?.('[data-cookie-settings], a[href="#cookie-settings"]');
      if (!t) return;
      e.preventDefault();
      setPanel(true);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      delete window.FidarConsent;
    };
  }, []);

  return (
    <>
      {banner && lifted && (
        <div
          role="region"
          aria-labelledby="fc-title"
          className="fixed inset-x-3 bottom-3 z-[80] overflow-hidden rounded-2xl border border-line bg-canvas-2 p-5 shadow-[0_24px_60px_-28px_rgba(13,11,26,0.45)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[27rem]"
        >
          <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--brand-gradient)" }} />
          <h2 id="fc-title">
            <Eyebrow>Cookies</Eyebrow>
          </h2>
          <p className="mt-3 text-[13px] leading-relaxed text-mute">
            With your consent, we use Google Analytics and Microsoft Clarity (including session recordings) to
            improve this site. Both stay off unless you allow them.{" "}
            <Link href={CONSENT.policyUrl} className={LINK}>
              Cookie Policy
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => decide(NONE)} className={`${BTN} max-sm:flex-1`}>
              Reject all
            </button>
            <button type="button" onClick={() => decide(ALL)} className={`${BTN} max-sm:flex-1`}>
              Accept all
            </button>
            <button
              type="button"
              onClick={() => setPanel(true)}
              className="ml-auto text-sm text-mute underline-offset-4 transition-colors hover:text-ink hover:underline max-sm:ml-0 max-sm:w-full max-sm:py-1"
            >
              Manage preferences
            </button>
          </div>
        </div>
      )}
      {panel && <Panel onDecide={decide} onClose={() => setPanel(false)} />}
    </>
  );
}

function Panel({ onDecide, onClose }: { onDecide: (c: Choices) => void; onClose: () => void }) {
  const [saved] = useState(readConsent);
  const [gpc] = useState(gpcOn);
  const [choices, setChoices] = useState<Choices>({ analytics: !!saved?.analytics, experience: !!saved?.experience });
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    setScrollLocked(true, "cookies");
    const root = dialog.current;
    (root?.querySelector<HTMLElement>("input[data-cat]") ?? root?.querySelector<HTMLElement>("button"))?.focus();
    return () => {
      setScrollLocked(false, "cookies");
      last?.focus?.();
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !dialog.current) return;
    const list = Array.from(dialog.current.querySelectorAll<HTMLElement>("a[href], button, input, summary")).filter(
      (x) => !(x as HTMLButtonElement).disabled && x.offsetParent !== null,
    );
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-[rgba(10,6,18,0.55)] p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fc-p-title"
        aria-describedby="fc-p-desc"
        className="relative flex max-h-[calc(100svh-24px)] w-full max-w-[40rem] flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.55)] sm:max-h-[calc(100svh-48px)]"
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--brand-gradient)" }} />

        <div className="border-b border-line px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Eyebrow>Privacy</Eyebrow>
              <h2 id="fc-p-title" className="mt-3 font-display text-2xl tracking-[-0.03em]">
                Cookie settings
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cookie settings"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-2 text-mute transition-colors hover:border-ink/50 hover:text-ink"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
          <p id="fc-p-desc" className="mt-3 text-[13px] leading-relaxed text-mute">
            Choose which optional technologies we may use. Optional categories are off unless you turn them on. Your
            choices apply to this browser and device. See our{" "}
            <Link href={CONSENT.policyUrl} className={LINK}>
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href={CONSENT.privacyUrl} className={LINK}>
              Privacy Policy
            </Link>
            . We do not sell or share your personal information.
          </p>
          {gpc && (
            <p role="status" className="mt-4 rounded-xl border border-line bg-panel-2 px-4 py-3 text-[13px] leading-relaxed text-ink">
              <strong className="font-medium">Global Privacy Control signal received.</strong> We have recorded it as a
              request to opt out of the sale or sharing of your personal information and of targeted advertising. We do
              none of these.
            </p>
          )}
        </div>

        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
          {CATEGORIES.map((cat) => {
            const on = cat.id === "necessary" || choices[cat.id];
            return (
              <div key={cat.id} className="border-b border-line py-5 last:border-b-0">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-[15px] font-medium text-ink">{cat.title}</h3>
                  {cat.id === "necessary" ? (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Always on</span>
                  ) : (
                    <label className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">{on ? "On" : "Off"}</span>
                      <span className="relative inline-flex">
                        <input
                          type="checkbox"
                          role="switch"
                          data-cat={cat.id}
                          checked={on}
                          aria-label={cat.title}
                          onChange={(e) => {
                            const id = cat.id as Category;
                            const v = e.target.checked;
                            setChoices((c) => ({ ...c, [id]: v }));
                          }}
                          className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0"
                        />
                        <span
                          aria-hidden
                          className="relative h-6 w-11 rounded-full bg-line-2 transition-colors duration-200 after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:shadow-[0_1px_2px_rgba(0,0,0,0.3)] after:transition-transform after:duration-200 peer-checked:bg-[image:var(--brand-gradient)] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
                        />
                      </span>
                    </label>
                  )}
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-mute">{cat.desc}</p>
                <details className="group mt-3">
                  <summary className="inline-flex cursor-pointer list-none items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                    <span aria-hidden className="transition-transform duration-200 group-open:rotate-90">
                      ›
                    </span>
                    Cookies and storage used ({cat.items.length})
                  </summary>
                  <div className="mt-3 overflow-x-auto rounded-xl border border-line">
                    <table className="w-full min-w-[32rem] border-collapse text-left text-[12px]">
                      <thead className="bg-panel-2 text-ink">
                        <tr>
                          {["Name", "Provider", "Purpose", "Type", "Duration"].map((h) => (
                            <th key={h} scope="col" className="px-3 py-2 font-medium">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="text-mute">
                        {cat.items.map((i) => (
                          <tr key={i.name} className="border-t border-line align-top">
                            <td className="px-3 py-2">
                              <code className="font-mono text-[11px] text-ink">{i.name}</code>
                            </td>
                            <td className="px-3 py-2">{i.provider}</td>
                            <td className="px-3 py-2">{i.purpose}</td>
                            <td className="px-3 py-2">{i.type}</td>
                            <td className="px-3 py-2">{i.duration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </div>
            );
          })}
          {saved?.id && (
            <p className="mb-5 text-[12px] leading-relaxed text-faint">
              Your consent ID: <code className="break-all font-mono text-mute">{saved.id}</code>. Quote it if you make a
              privacy request about this browser.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">
          <button type="button" onClick={() => onDecide(NONE)} className={`${BTN} max-sm:flex-1`}>
            Reject all
          </button>
          <button type="button" onClick={() => onDecide(ALL)} className={`${BTN} max-sm:flex-1`}>
            Accept all
          </button>
          <button
            type="button"
            onClick={() => onDecide(choices)}
            className="btn-brand inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium max-sm:w-full"
          >
            Save my choices
          </button>
        </div>
      </div>
    </div>
  );
}
