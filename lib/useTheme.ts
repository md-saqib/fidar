"use client";

import { useEffect, useState } from "react";
import { DEFAULT_THEME, THEME_COLOR, THEME_KEY, type Theme } from "./theme";

/** the theme as the DOM currently has it — the attribute is the source of truth */
export const readTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/**
 * Resolve the theme from scratch, by the same rule the blocking script in
 * app/layout.tsx uses: a stored choice, else DEFAULT_THEME.
 *
 * It exists as a belt to that script's braces. `data-theme` is written onto
 * <html> outside React, so React does not know it is there — and if React ever
 * has to throw the server tree away and rebuild from the root (which is what
 * it does on a hydration mismatch), the attribute goes with it and the site
 * silently reverts to the light defaults in `:root`. That happened for every
 * reduced-motion visitor until ScrambleText and CountUp stopped seeding state
 * from `useReducedMotion()`, and it would be invisible if it happened again.
 *
 * So ThemeToggle re-asserts the attribute once on mount. It cannot use
 * `readTheme` for that — an absent attribute reads as dark, which is the wrong
 * answer for someone who chose light — so the choice is resolved from storage.
 */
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

/**
 * Point the mobile browser chrome at the theme actually in force.
 *
 * `<meta name="theme-color">` can carry a `media` attribute, but the only
 * media it understands is `prefers-color-scheme` — which is the operating
 * system's answer, and this site's answer is allowed to differ from it. So
 * there is one tag and it gets rewritten, rather than two that guess.
 */
export function setThemeColor(theme: Theme) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[theme]);
}

/**
 * The current theme, as React state.
 *
 * The attribute on <html> is written before first paint by the blocking script
 * in app/layout.tsx and rewritten by ThemeToggle, so neither of those is a
 * render this hook could subscribe to. It watches the attribute itself, which
 * makes it correct whoever changed it and however.
 *
 * It returns DEFAULT_THEME until mount, because the server has no attribute to
 * read — and DEFAULT_THEME rather than a null, so nothing renders a third
 * "unknown" state. Almost everything on the site themes itself in CSS off the
 * same attribute and never needs this; the callers that do are the two places
 * CSS cannot reach — the header, which has to know whether the section under
 * it is dark (see Nav.tsx), and the WebGL instrument, whose palette lives in
 * shaders (see PlaneInstrumentGL.tsx).
 */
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
