"use client";

import { useCallback, useMemo, useState } from "react";
import { CAT_KEYS, compute, initialModel, type CatKey, type Mode, type ModelState } from "./model";
import * as t from "./transitions";

export type OpenState = Record<CatKey, boolean>;

const allOpen = (open: boolean) => Object.fromEntries(CAT_KEYS.map((k) => [k, open])) as OpenState;

export default function useRoiModel(seed?: Partial<Pick<ModelState, "region" | "customers">>) {
  const [model, setModel] = useState<ModelState>(() => ({ ...initialModel(), ...seed }));
  const [openState, setOpenState] = useState<OpenState>({ fraud: true, ops: false, friction: false, card: false, other: false });
  const [sharpened, setSharpened] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);

  const result = useMemo(() => compute(model), [model]);

  // any change to the model re-masks the saving until Calculate is pressed again
  const update = useCallback((fn: (s: ModelState) => ModelState) => {
    setModel(fn);
    setSharpened(false);
  }, []);

  const actions = useMemo(
    () => ({
      calculate: () => setSharpened(true),

      setRegion: (region: string) => update((s) => t.setRegion(s, region)),
      setCustomers: (customers: string) => update((s) => ({ ...s, customers })),
      setEnrollment: (enrollment: number) => update((s) => ({ ...s, enrollment })),
      setFee: (fee: string) => update((s) => ({ ...s, fee })),

      setMode: (id: string, mode: Mode) => {
        update((s) => t.setMode(s, id, mode));
        setFocusId(id);
      },
      setItemRate: (id: string, v: number) => update((s) => t.setItemRate(s, id, v)),
      setCustom: (id: string, v: number) => update((s) => t.setCustom(s, id, v)),
      setAllModes: (mode: Mode) => update((s) => t.setAllModes(s, mode)),
      setCategoryMode: (key: CatKey, mode: Mode) => update((s) => t.setCategoryMode(s, key, mode)),
      resetToBenchmark: () => update(t.resetToBenchmark),
      resetToCompany: () => update(t.resetToCompany),

      toggleCategory: (key: CatKey) => {
        setOpenState((o) => ({ ...o, [key]: !o[key] }));
        setSharpened(false);
      },
      setAllCategories: () => {
        setOpenState((o) => allOpen(Object.values(o).some((v) => !v)));
        setSharpened(false);
      },
      // opens every folder for a printed copy without re-masking
      expandForPrint: () => setOpenState(allOpen(true)),

      clearFocus: () => setFocusId(null),
    }),
    [update],
  );

  return { model, result, openState, sharpened, focusId, actions };
}

export type RoiModel = ReturnType<typeof useRoiModel>;
