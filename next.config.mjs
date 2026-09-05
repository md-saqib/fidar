/**
 * Vercel is the host. It builds this the ordinary way — `npm run build`, no
 * flags, no configuration beyond the environment below — which is why almost
 * nothing in here is unconditional.
 *
 * GitHub Pages is kept as a secondary target for preview links, and it is the
 * only reason the static-export branch exists. Pages serves this repo as a
 * *project* page at https://md-saqib.github.io/fidar/, so it needs an export
 * into `out/` and a `/fidar` prefix on every URL — both of which would be
 * actively wrong on Vercel, where the site sits at the root of its own domain.
 * The workflow sets GITHUB_PAGES=true; nothing else does.
 */
const isPages = process.env.GITHUB_PAGES === "true";

/**
 * A static export *without* the Pages prefix. `scripts/og.mjs` needs one: it
 * serves `out/` from the root of a local server, so a build carrying the
 * `/fidar` basePath would have every asset URL miss and the captures would come
 * out unstyled. `EXPORT=true npm run build` is that build.
 */
const isExport = isPages || process.env.EXPORT === "true";

const repo = "fidar";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The site is indexed with trailing-slash URLs, so canonicals, the sitemap
  // and every internal link keep that shape. True on both targets.
  trailingSlash: true,

  // `agenti5` sits next to this repo with its own lockfile, so Next infers a
  // shared workspace root at E:\Projects and then looks for this build's trace
  // files under the wrong directory. Pin the root to this project.
  outputFileTracingRoot: import.meta.dirname,

  // ---- the export-only half ----
  // Spread rather than set to undefined: `output: undefined` is not the same
  // as the key being absent, and Vercel should see a plain server build with
  // no export, no basePath and its own image optimization intact.
  ...(isExport
    ? {
        output: "export",
        // no optimization server exists behind a static export
        images: { unoptimized: true },
      }
    : {}),
  // The prefix is Pages-specific, not export-specific — see isExport above.
  ...(isPages ? { basePath: `/${repo}`, assetPrefix: `/${repo}/` } : {}),

  env: {
    // basePath only rewrites framework (_next/*) URLs — files in public/ that
    // we reference by a root-relative path need the prefix applied by hand,
    // which is what lib/asset.ts does with this. Empty on Vercel, so `asset()`
    // is a no-op there.
    NEXT_PUBLIC_BASE_PATH: isPages ? `/${repo}` : "",

    // Absolute origin for canonical URLs and social-card images, which have to
    // be absolute to resolve for a crawler. A Vercel preview can override it so
    // previews point at themselves rather than at production; a Pages build
    // points at itself so its links are not broken.
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ??
      (isPages ? `https://md-saqib.github.io/${repo}` : "https://fidar.ai"),
  },
};

export default nextConfig;
