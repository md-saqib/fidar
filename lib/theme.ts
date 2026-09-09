/**
 * The one name the theme is stored under.
 *
 * Shared because two places have to agree on it and they are written in
 * different languages: the blocking script in app/layout.tsx, which is a
 * string, and components/ThemeToggle.tsx, which is React. A literal typed
 * twice is a literal that will eventually be typed differently.
 *
 * No "use client" in this file, deliberately: app/layout.tsx is a server
 * component and imports THEME_KEY to build that script. The hook that reads
 * the theme at runtime lives in lib/useTheme.ts, so the boundary stays where
 * the React is rather than where the constant is.
 */
export const THEME_KEY = "fidar-theme";

export type Theme = "light" | "dark";

/**
 * What the site opens on when nothing has been chosen — and it is not the
 * operating system's preference.
 *
 * Two of the homepage's surfaces were composed as lit objects in a dark room:
 * the hero's graded footage and the four-plane instrument. Both now have a
 * light reading and neither is worse for it, but dark is the state they were
 * drawn in, so a visitor who has never touched the switch sees the site as it
 * was designed rather than as their laptop's brightness setting implies.
 *
 * A stored choice still wins over this, always. The OS is what stops leading.
 */
export const DEFAULT_THEME: Theme = "dark";

/** the two `--canvas` values, for the browser chrome — see setThemeColor */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#fbfafd",
  dark: "#100a1c",
};
