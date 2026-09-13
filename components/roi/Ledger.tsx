"use client";

import { CAT_KEYS, MODES, MODE_LABEL, costItems, money, rate, rateFor, regionMultipliers } from "./model";
import { RateInput, Segmented, Tween } from "./primitives";
import type { RoiModel } from "./useRoiModel";

const MODE_OPTIONS = MODES.map((k) => ({ key: k, label: MODE_LABEL[k] }));

export default function Ledger({ roi }: { roi: RoiModel }) {
  const { model, result, openState, focusId, actions } = roi;
  const locked = model.dataMode === "benchmark";
  const m = regionMultipliers[model.region];
  const anyClosed = Object.values(openState).some((v) => !v);

  return (
    <section className="rounded-2xl border border-line bg-canvas-2">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 lg:px-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">Step 02</p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.03em]">Where the money goes</h2>
        </div>
        <button
          type="button"
          onClick={actions.setAllCategories}
          className="roi-noprint rounded-lg border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mute transition-colors hover:border-line-2 hover:text-ink"
        >
          {anyClosed ? "Expand all" : "Collapse all"}
        </button>
      </div>

      <div className="hidden grid-cols-[1fr_14rem_7rem] gap-4 border-b border-line px-6 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-faint md:grid">
        <span>Cost driver</span>
        <span>Per customer / year</span>
        <span className="text-right">Annual</span>
      </div>

      <div className="divide-y divide-line">
        {CAT_KEYS.map((key) => {
          const cat = costItems[key];
          const custom = key === "other";
          const open = openState[key];
          const share = result.total > 0 ? (result.catTotals[key] / result.total) * 100 : 0;

          return (
            <div key={key} className="roi-cat" data-open={open}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 lg:px-6">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => actions.toggleCategory(key)}
                  className="group flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span aria-hidden className="h-3 w-3 shrink-0 rounded-[4px]" style={{ background: cat.color }} />
                  <span className="font-display text-base font-bold tracking-[-0.02em] text-ink">{cat.name}</span>
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className={`roi-noprint h-4 w-4 text-faint transition-transform duration-300 group-hover:text-ink ${open ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {!custom && (
                  <span className="roi-noprint">
                    <Segmented
                      size="sm"
                      label={`Set every rate in ${cat.name} at once`}
                      options={MODE_OPTIONS}
                      value={model.categoryMode[key]}
                      onChange={(mode) => actions.setCategoryMode(key, mode)}
                    />
                  </span>
                )}

                <span className="w-12 text-right font-mono text-[11px] tabular-nums text-faint">{share.toFixed(1)}%</span>
                <Tween value={result.catTotals[key]} format={money} className="w-20 text-right font-mono text-sm font-semibold tabular-nums text-ink" />
              </div>

              <div className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
                <div className="overflow-hidden">
                  <ul className="border-t border-dashed border-line bg-panel">
                    {cat.items.map((item) => {
                      const lo = item.min * m;
                      const hi = item.max * m;
                      const mode = model.itemMode[item.id] || "avg";
                      const value = rateFor(model, key, item);

                      return (
                        <li
                          key={item.id}
                          className="grid gap-4 border-b border-line px-5 py-5 last:border-b-0 md:grid-cols-[1fr_14rem_7rem] lg:px-6"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">{item.name}</p>
                            <p className="mt-1 text-[13px] leading-relaxed text-mute">{item.desc}</p>
                            <p className="mt-2 flex flex-wrap gap-x-2 font-mono text-[9px] uppercase tracking-[0.14em]">
                              <span className="text-faint">Source</span>
                              <span className="normal-case tracking-normal text-mute">{item.source}</span>
                            </p>
                          </div>

                          <div className="space-y-2">
                            {custom ? (
                              <>
                                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">Your figure</p>
                                <RateInput
                                  id={item.id}
                                  label={`Annual cost per customer for ${item.name}`}
                                  value={value}
                                  disabled={locked}
                                  onChange={(v) => actions.setCustom(item.id, v)}
                                />
                              </>
                            ) : (
                              <>
                                <p className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                                  Expected range
                                  <span className="text-[11px] normal-case tracking-normal text-mute">
                                    {rate(lo)} – {rate(hi)}
                                  </span>
                                </p>
                                <span className="roi-noprint block">
                                  <Segmented
                                    size="sm"
                                    label={`Rate to use for ${item.name}`}
                                    options={MODE_OPTIONS}
                                    value={mode}
                                    onChange={(k) => actions.setMode(item.id, k)}
                                  />
                                </span>
                                <RateInput
                                  id={item.id}
                                  label={`Rate for ${item.name}, editable under any preset`}
                                  value={value}
                                  disabled={locked}
                                  focus={focusId === item.id && !locked}
                                  onFocused={actions.clearFocus}
                                  onChange={(v) => actions.setItemRate(item.id, v)}
                                />
                              </>
                            )}
                          </div>

                          <p className="font-mono text-sm tabular-nums text-ink md:text-right">
                            <span className="mr-2 text-[9px] uppercase tracking-[0.16em] text-faint md:hidden">Annual</span>
                            {money(result.lines[item.id] ?? 0)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-line bg-panel-2 px-5 py-4 lg:px-6">
        <span className="font-display text-base font-bold tracking-[-0.02em]">Total annual exposure</span>
        <span className="flex items-baseline gap-4">
          <span className="font-mono text-[11px] tabular-nums text-faint">{rate(result.perCustomer)} / customer</span>
          <Tween value={result.total} format={money} className="font-mono text-lg font-semibold tabular-nums text-ink" />
        </span>
      </div>
    </section>
  );
}
