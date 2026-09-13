"use client";

import { ENROL_MAX, ENROL_MIN, MODES, REGIONS, sourceNote, type Mode } from "./model";
import { Segmented } from "./primitives";
import type { RoiModel } from "./useRoiModel";

const ALL_OPTIONS = MODES.map((k) => ({
  key: k,
  label: { below: "All half min", min: "All min", avg: "All average", max: "All max" }[k],
})) as { key: Mode; label: string }[];

const fieldLabel = "font-mono text-[10px] uppercase tracking-[0.18em] text-mute";
const box =
  "w-full rounded-xl border border-line bg-canvas px-3.5 py-3 text-sm text-ink outline-none transition-colors hover:border-line-2 focus:border-(--brand-3)";

export default function Inputs({ roi }: { roi: RoiModel }) {
  const { model, result, actions } = roi;
  const fill = ((model.enrollment - ENROL_MIN) / (ENROL_MAX - ENROL_MIN)) * 100;

  return (
    <section className="rounded-2xl border border-line bg-canvas-2">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-4 lg:px-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Step 01 · Four inputs drive the model</p>
          <div role="tablist" aria-label="Data source" className="mt-2 inline-flex rounded-xl border border-line bg-panel p-1">
            {(
              [
                ["benchmark", "Regional benchmarks", actions.resetToBenchmark],
                ["company", "Your company", actions.resetToCompany],
              ] as const
            ).map(([key, label, onClick]) => {
              const on = model.dataMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={onClick}
                  className={`rounded-lg px-4 py-2 font-display text-sm font-semibold tracking-[-0.01em] transition-colors duration-300 ${
                    on ? "bg-canvas-2 text-ink shadow-[0_1px_2px_rgba(13,11,26,0.12)]" : "text-faint hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-5 px-5 py-6 sm:grid-cols-2 lg:px-6">
        <div>
          <label htmlFor="roi-region" className={fieldLabel}>
            Region
          </label>
          <div className="relative mt-2">
            <select id="roi-region" value={model.region} onChange={(e) => actions.setRegion(e.target.value)} className={`${box} appearance-none pr-10`}>
              {REGIONS.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
          <p className="mt-1.5 font-mono text-[10px] text-faint">Rates adjusted ×{result.multiplier.toFixed(2)}</p>
        </div>

        <div>
          <label htmlFor="roi-customers" className={fieldLabel}>
            Active digital customers
          </label>
          <input
            id="roi-customers"
            type="number"
            min={0}
            step={10000}
            inputMode="numeric"
            value={model.customers}
            onChange={(e) => actions.setCustomers(e.target.value)}
            className={`${box} mt-2 font-mono tabular-nums`}
          />
          <p className="mt-1.5 font-mono text-[10px] text-faint">{result.customers.toLocaleString("en-US")} customers</p>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="roi-enrol" className={fieldLabel}>
              Fidar enrolment
            </label>
            <span className="font-mono text-[10px] text-faint">{Math.round(result.enrolled).toLocaleString("en-US")} customers</span>
          </div>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums tracking-[-0.03em]">
            {model.enrollment}
            <span className="text-base text-faint">%</span>
          </p>
          <input
            id="roi-enrol"
            type="range"
            min={ENROL_MIN}
            max={ENROL_MAX}
            step={1}
            value={model.enrollment}
            onChange={(e) => actions.setEnrollment(parseFloat(e.target.value))}
            aria-label="Share of customers enrolled on Fidar"
            className="roi-range mt-3 w-full"
            style={{ background: `linear-gradient(90deg, var(--brand-1), var(--brand-3) ${fill}%, var(--line-2) ${fill}%)` }}
          />
        </div>

        <div>
          <label htmlFor="roi-fee" className={fieldLabel}>
            Fidar license, per customer per year
          </label>
          <div className={`${box} mt-2 flex items-center gap-2 focus-within:border-(--brand-3)`}>
            <span className="font-mono text-faint">$</span>
            <input
              id="roi-fee"
              type="number"
              min={0}
              step={0.01}
              inputMode="decimal"
              value={model.fee}
              onChange={(e) => actions.setFee(e.target.value)}
              className="w-full min-w-0 bg-transparent font-mono tabular-nums outline-none"
            />
          </div>
        </div>
      </div>

      <div className="roi-noprint flex flex-col gap-3 border-t border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <Segmented label="Set every rate at once" options={ALL_OPTIONS} value={model.allMode} onChange={actions.setAllModes} />
        <p className="max-w-md text-xs leading-relaxed text-mute">{sourceNote(model)}</p>
      </div>
    </section>
  );
}
