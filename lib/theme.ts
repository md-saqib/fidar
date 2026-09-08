/**
 * The one name the theme is stored under.
 *
 * Shared because two places have to agree on it and they are written in
 * different languages: the blocking script in app/layout.tsx, which is a
 * string, and components/ThemeToggle.tsx, which is React. A literal typed
 * twice is a literal that will eventually be typed differently.
 */
export const THEME_KEY = "fidar-theme";

export type Theme = "light" | "dark";
