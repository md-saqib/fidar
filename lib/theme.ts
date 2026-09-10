export const THEME_KEY = "fidar-theme";

export type Theme = "light" | "dark";

export const DEFAULT_THEME: Theme = "light";

/** the two `--canvas` values, for the browser chrome — see setThemeColor */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#fbfafd",
  dark: "#100a1c",
};
