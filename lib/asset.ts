/**
 * Prefixes a path in `public/` with the deploy basePath.
 *
 * Next rewrites its own `_next/*` URLs when `basePath` is set, but it does not
 * touch root-relative paths we write ourselves — so on a GitHub Pages project
 * site those would resolve against the domain root and 404. Route every
 * public/ asset through this.
 *
 * The value is inlined at build time, so this works in client components.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string) {
  return `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
}
