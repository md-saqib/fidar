import { CAT_KEYS, DEFAULTS, ENROL_MIN, costItems, seedFor, type CatKey, type Mode, type ModelState } from "./model";

const categoryOf = (id: string) => CAT_KEYS.find((k) => costItems[k].items.some((it) => it.id === id)) ?? null;

const findItem = (id: string) => {
  for (const k of CAT_KEYS) {
    const it = costItems[k].items.find((i) => i.id === id);
    if (it) return it;
  }
  return null;
};

const clean = (v: number) => (isNaN(v) || v < 0 ? 0 : v);

export const setRegion = (s: ModelState, region: string): ModelState => ({ ...s, region, belowValues: {} });

export function setMode(s: ModelState, id: string, mode: Mode): ModelState {
  const item = findItem(id);
  if (!item) return s;
  const owner = categoryOf(id);
  return {
    ...s,
    allMode: null,
    itemMode: { ...s.itemMode, [id]: mode },
    categoryMode: owner ? { ...s.categoryMode, [owner]: null } : s.categoryMode,
    belowValues: { ...s.belowValues, [id]: seedFor(item, mode, s.region) },
  };
}

export const setItemRate = (s: ModelState, id: string, v: number): ModelState => ({ ...s, belowValues: { ...s.belowValues, [id]: clean(v) } });

export const setCustom = (s: ModelState, id: string, v: number): ModelState => ({ ...s, customValues: { ...s.customValues, [id]: clean(v) } });

export function setAllModes(s: ModelState, mode: Mode): ModelState {
  const itemMode = { ...s.itemMode };
  const belowValues = { ...s.belowValues };
  const categoryMode = { ...s.categoryMode };
  for (const key of CAT_KEYS) {
    if (key === "other") continue;
    categoryMode[key] = mode;
    for (const item of costItems[key].items) {
      itemMode[item.id] = mode;
      delete belowValues[item.id];
    }
  }
  return { ...s, allMode: mode, categoryMode, itemMode, belowValues };
}

export function setCategoryMode(s: ModelState, key: CatKey, mode: Mode): ModelState {
  const itemMode = { ...s.itemMode };
  const belowValues = { ...s.belowValues };
  for (const item of costItems[key].items) {
    itemMode[item.id] = mode;
    delete belowValues[item.id];
  }
  return { ...s, allMode: null, categoryMode: { ...s.categoryMode, [key]: mode }, itemMode, belowValues };
}

export function resetToBenchmark(s: ModelState): ModelState {
  const customValues = { ...s.customValues };
  for (const item of costItems.other.items) customValues[item.id] = 0;
  return setAllModes({ ...s, dataMode: "benchmark", customers: DEFAULTS.customers, enrollment: DEFAULTS.enrollment, fee: DEFAULTS.fee, customValues }, "avg");
}

export function resetToCompany(s: ModelState): ModelState {
  const belowValues: Record<string, number> = {};
  const customValues: Record<string, number> = {};
  for (const key of CAT_KEYS) {
    for (const item of costItems[key].items) {
      if (key === "other") customValues[item.id] = 0;
      else belowValues[item.id] = 0;
    }
  }
  const categoryMode = Object.fromEntries(Object.keys(s.categoryMode).map((k) => [k, null]));
  return { ...s, dataMode: "company", customers: "", enrollment: ENROL_MIN, fee: "", belowValues, customValues, allMode: null, categoryMode };
}
