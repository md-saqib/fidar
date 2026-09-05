import type { Metadata } from "next";

export const SITE_NAME = "Fidar";
export const SITE_TAGLINE = "The Cryptographic Trust Fabric for the Agentic Enterprise";

/** Inlined at build time by next.config.mjs. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fidar.ai"
).replace(/\/$/, "");

export type PageKey =
  | "home"
  | "platform"
  | "solutions"
  | "why-fidar"
  | "trust-center"
  | "company"
  | "book-a-demo"
  | "veri5"
  | "identi5"
  | "gatei5"
  | "agenti5";

/**
 * Every page's share card is a 1200x630 capture of its own hero, produced by
 * `npm run og` (scripts/og.mjs). Regenerate whenever hero copy or art changes.
 *
 * The path is deliberately not run through `asset()`: SITE_URL already carries
 * the deploy basePath on a project-page build, so prefixing here as well would
 * build a doubled `/fidar/fidar/og/*.png` and every card would 404.
 */
const OG_KEYS = new Set<string>([
  "home",
  "platform",
  "solutions",
  "why-fidar",
  "trust-center",
  "company",
  "book-a-demo",
]);

function ogImage(key: PageKey) {
  // The four product pages do not have captures yet — `npm run og` renders one
  // per hero and theirs are still being built. Falling back to the platform
  // card keeps every share preview a real image instead of a 404.
  return OG_KEYS.has(key) ? `/og/${key}.png` : "/og/platform.png";
}

/**
 * Builds the full metadata block for a page. Titles and descriptions avoid
 * dashes as separators — a pipe reads more cleanly when a crawler or a share
 * card truncates the string.
 */
export function pageMetadata({
  key,
  path,
  title,
  description,
}: {
  key: PageKey;
  /** route path with a trailing slash, matching the exported file layout */
  path: string;
  /** the leading half of the title; the root template appends the site name */
  title?: string;
  description: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | ${SITE_TAGLINE}`;
  const image = `${SITE_URL}${ogImage(key)}`;

  return {
    title: title ?? { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url,
      title: fullTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
