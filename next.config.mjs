/**
 * The site is fully static, so it always builds as an export into `out/`.
 *
 * GitHub Pages serves this repo as a *project* page at
 * https://md-saqib.github.io/fidar/, so every asset URL needs the `/fidar`
 * prefix. That prefix would break a local preview, so it is applied only when
 * the deploy workflow sets GITHUB_PAGES=true.
 */
const isPages = process.env.GITHUB_PAGES === "true";
const repo = "fidar";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // `agenti5` sits next to this repo with its own lockfile, so Next infers a
  // shared workspace root at E:\Projects and then looks for this build's trace
  // files under the wrong directory. Pin the root to this project.
  outputFileTracingRoot: import.meta.dirname,
  // no image optimization server exists on Pages
  images: { unoptimized: true },
  basePath: isPages ? `/${repo}` : "",
  assetPrefix: isPages ? `/${repo}/` : undefined,
  // basePath only rewrites framework (_next/*) URLs — files in public/ that we
  // reference by a root-relative path need the prefix applied by hand, so
  // expose it to the client via lib/asset.ts
  env: {
    NEXT_PUBLIC_BASE_PATH: isPages ? `/${repo}` : "",
    // Absolute origin for canonical URLs and social-card images, which have to
    // be absolute to resolve for a crawler. fidar.ai is the canonical home; a
    // Pages build points at itself so previews there are not broken links.
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ??
      (isPages ? `https://md-saqib.github.io/${repo}` : "https://fidar.ai"),
  },
  // emit /path/index.html so Pages resolves routes without a rewrite rule
  trailingSlash: true,
};

export default nextConfig;
