"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// eases a displayed number toward its target; a new `restart` key counts it up from zero
export function useTween(target: number, duration = 420, restart?: unknown) {
  const reduced = useReducedMotion();
  const start = restart !== undefined ? 0 : target;
  const [value, setValue] = useState(start);
  const current = useRef(start);
  const lastRestart = useRef(restart);

  useEffect(() => {
    let from = current.current;
    if (restart !== lastRestart.current) {
      lastRestart.current = restart;
      from = 0;
    }
    if (reduced || Math.abs(target - from) < 0.005) {
      current.current = target;
      setValue(target);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      current.current = from + (target - from) * e;
      setValue(current.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, restart, reduced]);

  return value;
}

export function Tween({
  value,
  format,
  duration,
  restart,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  restart?: unknown;
  className?: string;
}) {
  const shown = useTween(value, duration, restart);
  return <span className={className}>{format(shown)}</span>;
}

// a number box that keeps the raw draft while typing and shows the model's value otherwise
export function RateInput({
  id,
  value,
  onChange,
  disabled,
  focus,
  onFocused,
  label,
  className = "",
}: {
  id: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  focus?: boolean;
  onFocused?: () => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    if (!focus || !ref.current) return;
    ref.current.focus();
    ref.current.select();
    onFocused?.();
  }, [focus, onFocused]);

  return (
    <label
      className={`flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 transition-colors focus-within:border-(--brand-3) ${
        disabled ? "opacity-60" : "hover:border-line-2"
      } ${className}`}
    >
      <span className="font-mono text-xs text-faint">$</span>
      <input
        ref={ref}
        id={id}
        type="number"
        min={0}
        step={0.01}
        inputMode="decimal"
        aria-label={label}
        disabled={disabled}
        value={draft ?? value.toFixed(2)}
        onFocus={() => setDraft(value.toFixed(2))}
        onBlur={() => setDraft(null)}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(parseFloat(e.target.value));
        }}
        className="w-full min-w-0 bg-transparent py-2 font-mono text-sm tabular-nums text-ink outline-none max-lg:text-base disabled:cursor-not-allowed"
      />
    </label>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: {
  options: { key: T; label: string }[];
  value: T | null | undefined;
  onChange: (k: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-xl border border-line bg-panel p-1">
      {options.map((o) => {
        const on = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.key)}
            className={`rounded-lg font-mono uppercase tracking-[0.14em] transition-colors duration-300 ${
              size === "sm" ? "px-2 py-1 text-[9px]" : "px-3 py-1.5 text-[10px]"
            } ${on ? "bg-canvas-2 text-ink shadow-[0_1px_2px_rgba(13,11,26,0.12)]" : "text-faint hover:bg-canvas-2/60 hover:text-(--brand-3)"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
