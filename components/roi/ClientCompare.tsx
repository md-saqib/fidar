"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Logo from "../Logo";
import { SECONDS_PER_YEAR, money, moneyExact, pct } from "./model";
import { Tween } from "./primitives";
import type { RoiModel } from "./useRoiModel";

const EASE = [0.16, 1, 0.3, 1] as const;
const REVEAL_MS = 1600;

export type Client = { name: string; logo: string };

const NAME_KEY = "fidar-client-name";
const LOGO_KEY = "fidar-client-logo";

export function useClient() {
  const [client, setClient] = useState<Client>({ name: "", logo: "" });

  useEffect(() => {
    try {
      setClient({ name: localStorage.getItem(NAME_KEY) || "", logo: localStorage.getItem(LOGO_KEY) || "" });
    } catch {}
  }, []);

  const apply = (next: Client) => {
    setClient(next);
    try {
      localStorage.setItem(NAME_KEY, next.name);
      localStorage.setItem(LOGO_KEY, next.logo);
    } catch {
      // a large logo may exceed the storage quota; it still shows for this session
      try {
        localStorage.setItem(NAME_KEY, next.name);
      } catch {}
      alert("That logo is too large for this browser to remember between visits — it will show now, but you may need to re-upload it next time.");
    }
  };

  const clear = () => {
    setClient({ name: "", logo: "" });
    try {
      localStorage.removeItem(NAME_KEY);
      localStorage.removeItem(LOGO_KEY);
    } catch {}
  };

  return { client, apply, clear, has: Boolean(client.name || client.logo) };
}

function Ticker({ perYear, since, label }: { perYear: number; since: number; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const step = () => {
      const elapsed = (performance.now() - since) / 1000;
      if (ref.current) ref.current.textContent = moneyExact(elapsed * (Math.max(0, perYear) / SECONDS_PER_YEAR));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [perYear, since]);

  return (
    <div className="text-center">
      <span ref={ref} className="block font-mono text-2xl font-semibold tabular-nums tracking-tight text-ink">
        $0
      </span>
      <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-faint">{label}</span>
    </div>
  );
}

export function ClientCompare({ roi, client }: { roi: RoiModel; client: Client }) {
  const { result, sharpened } = roi;
  const reduced = useReducedMotion();
  const openedAt = useRef(performance.now());
  const [calcAt, setCalcAt] = useState(0);

  useEffect(() => {
    setCalcAt(sharpened ? performance.now() : 0);
  }, [sharpened]);

  const who = client.name || "Your organisation";
  const saved = Math.max(0, result.net);
  const shareSaved = result.exposure > 0 ? Math.max(0, Math.min(100, (saved / result.exposure) * 100)) : 0;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      aria-live="polite"
      className="relative overflow-hidden rounded-3xl border border-line bg-canvas-2 p-5 shadow-[0_30px_80px_-50px_rgba(13,11,26,0.45)] lg:p-6"
    >
      <div className="flex items-center gap-3">
        {client.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={client.logo} alt="" className="h-10 w-10 rounded-xl border border-line bg-canvas object-contain p-1" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ background: "var(--brand-gradient)" }}>
            {who.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold tracking-[-0.03em]">{who}</p>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Annual fraud position</p>
        </div>
      </div>

      <div aria-hidden className="relative mt-5 h-28 overflow-hidden rounded-2xl border border-line bg-panel">
        <span className="absolute left-[8%] top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center">
          {!reduced && <span className="animate-ping-soft absolute inset-0 rounded-full bg-danger/40" />}
          <span className="relative h-4 w-4 rounded-full bg-danger shadow-[0_0_18px_var(--danger)]" />
        </span>

        {!reduced &&
          [0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={`${i}-${sharpened}`}
              className="absolute top-1/2 h-1.5 w-1.5 rounded-full bg-danger"
              style={{ marginTop: (i - 2) * 9 }}
              initial={{ left: "12%", opacity: 0 }}
              animate={{ left: ["12%", sharpened ? "58%" : "72%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.8, delay: i * 0.36, repeat: Infinity, ease: "easeIn" }}
            />
          ))}

        <span className="absolute right-[10%] top-1/2 flex h-20 w-20 -translate-y-1/2 items-center justify-center">
          <AnimatePresence>
            {sharpened && (
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="absolute inset-0 rounded-full p-[2px]"
                style={{ background: "conic-gradient(var(--brand-1), var(--brand-3), var(--brand-5), var(--brand-1))" }}
              >
                <span className="block h-full w-full rounded-full bg-canvas-2/80" />
              </motion.span>
            )}
          </AnimatePresence>
          <span
            className={`relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border bg-canvas transition-colors duration-500 ${
              sharpened ? "border-line" : "border-danger"
            }`}
          >
            {client.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={client.logo} alt="" className="h-full w-full object-contain p-1" />
            ) : (
              <span className="px-1 text-center text-[8px] font-bold leading-tight text-ink">{who.slice(0, 10)}</span>
            )}
          </span>
        </span>

        <span className="absolute bottom-2 left-3 font-mono text-[8px] uppercase tracking-[0.18em] text-danger">Fraud</span>
        <span className={`absolute bottom-2 right-3 font-mono text-[8px] uppercase tracking-[0.18em] ${sharpened ? "text-verify" : "text-faint"}`}>
          {sharpened ? "Shielded by Fidar" : "Exposed"}
        </span>
      </div>

      {!reduced && (
        <div className="mt-4">
          {sharpened && calcAt ? (
            <Ticker perYear={result.net} since={calcAt} label="saved by Fidar since you pressed calculate" />
          ) : (
            <Ticker perYear={result.exposure} since={openedAt.current} label="lost to fraud since you opened this" />
          )}
        </div>
      )}

      <div className="mt-5 space-y-3">
        <Metric label="Without Fidar · cost of fraud / year" tone="danger" width={100}>
          <Tween value={result.exposure} format={money} />
        </Metric>
        <Metric label="With Fidar · recovered / year" tone="brand" width={sharpened ? shareSaved : 0}>
          {sharpened ? <Tween value={saved} format={money} duration={REVEAL_MS} restart="on" /> : "—"}
        </Metric>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="flex items-baseline gap-3">
          <span className="brand-text font-display text-4xl font-bold tabular-nums tracking-[-0.05em]">
            {sharpened ? <Tween value={result.roi} format={pct} duration={REVEAL_MS} restart="on" /> : "—"}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">Return on the Fidar license · year one</span>
        </p>
        <p className="mt-2 text-xs leading-relaxed text-mute">
          {sharpened
            ? `${who} keeps ${shareSaved.toFixed(0)}% of what fraud costs it today — ${money(saved)} back, every year, on a ${money(result.exposure - saved)} residual.`
            : `Press CALCULATE in the panel to reveal what ${who} saves with Fidar.`}
        </p>
      </div>
    </motion.div>
  );
}

function Metric({ label, tone, width, children }: { label: string; tone: "danger" | "brand"; width: number; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{label}</span>
        <span className="font-mono text-sm font-semibold tabular-nums text-ink">{children}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-panel-2">
        <span
          className="block h-full rounded-full transition-[width] duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ width: `${width}%`, background: tone === "danger" ? "var(--danger)" : "var(--brand-gradient)" }}
        />
      </div>
    </div>
  );
}

export function ClientDialog({
  open,
  client,
  onClose,
  onApply,
  onClear,
}: {
  open: boolean;
  client: Client;
  onClose: () => void;
  onApply: (c: Client) => void;
  onClear: () => void;
}) {
  const [name, setName] = useState(client.name);
  const [logo, setLogo] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName(client.name);
    setLogo(null);
    requestAnimationFrame(() => nameRef.current?.focus());
  }, [open, client.name]);

  const shown = logo || client.logo;

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert("Please choose an image under 8 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="roi-noprint fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), onClose())}
        >
          <div className="absolute inset-0 bg-[rgba(10,6,18,0.55)] backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Personalise this model for a client"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative w-full max-w-md rounded-3xl border border-line bg-canvas-2 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-lg font-bold tracking-[-0.03em]">Personalise for a client</p>
              <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-mute hover:text-ink">
                ×
              </button>
            </div>

            <label htmlFor="roi-client-name" className="mt-5 block font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
              Organisation name
            </label>
            <input
              ref={nameRef}
              id="roi-client-name"
              type="text"
              maxLength={42}
              autoComplete="off"
              placeholder="e.g. Meridian Bank"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-line bg-canvas px-3.5 py-3 text-sm outline-none focus:border-(--brand-3) max-lg:text-base"
            />

            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">Organisation logo</p>
            <label className="relative mt-2 flex h-28 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-line-2 bg-panel text-center text-xs text-mute transition-colors hover:border-(--brand-3)">
              {shown ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shown} alt="" className="max-h-20 max-w-[70%] object-contain" />
              ) : (
                <span className="px-6">Click to upload — PNG, JPG or SVG, up to 8 MB</span>
              )}
              <input type="file" accept="image/*" onChange={onFile} aria-label="Upload organisation logo" className="absolute inset-0 cursor-pointer opacity-0" />
            </label>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClear}
                className="rounded-xl border border-line px-4 py-2.5 text-sm text-mute transition-colors hover:border-line-2 hover:text-ink"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => onApply({ name: name.trim(), logo: logo || client.logo })}
                className="btn-brand rounded-xl px-5 py-2.5 text-sm font-medium"
              >
                Show comparison
              </button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
              Stored only in this browser · <Logo className="h-2.5 w-auto opacity-70" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
