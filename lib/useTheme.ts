"use client";

import { useEffect, useState } from "react";
import { DEFAULT_THEME, THEME_COLOR, THEME_KEY, type Theme } from "./theme";

/** the theme as the DOM currently has it — the attribute is the source of truth */
export const readTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

export function resolveTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    /* private mode: nothing was stored, so the default stands */
  }
  return DEFAULT_THEME;
}

/** Put the theme back on <html> if something has taken it off. */
export function assertTheme(): Theme {
  const theme = document.documentElement.dataset.theme === undefined
    ? resolveTheme()
    : readTheme();
  document.documentElement.dataset.theme = theme;
  setThemeColor(theme);
  return theme;
}

export function setThemeColor(theme: Theme) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[theme]);
}

export function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();

    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  return theme;
}
