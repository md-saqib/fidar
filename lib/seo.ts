import type { Metadata } from "next";

export const SITE_NAME = "Fidar";
export const SITE_TAGLINE = "The Trust Infrastructure for the AI Economy";

/** Inlined at build time by next.config.mjs. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fidar.ai").replace(/\/$/, "");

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
  | "quanti5"
  | "agenti5"
  | "vaulti5"
  | "vaulti5-privacy"
  | "vaulti5-iphone-privacy"
  | "vaulti5-extension-policy";

const OG_KEYS = new Set<string>(["home", "platform", "solutions", "why-fidar", "trust-center", "company", "book-a-demo"]);

function ogImage(key: PageKey) {
  return OG_KEYS.has(key) ? `/og/${key}.png` : "/og/platform.png";
}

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
