import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * Routes are listed with a trailing slash to match the `trailingSlash` export
 * layout, so a crawler is never redirected between two spellings of the same
 * page. Only shipped routes belong here — the rest land in a later pass.
 */
const ROUTES = [
  "/",
  "/platform/",
  "/platform/veri5/",
  "/platform/identi5/",
  "/platform/gatei5/",
  "/platform/agenti5/",
  "/solutions/",
  "/why-fidar/",
  "/trust-center/",
  "/company/",
  "/book-a-demo/",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: route === "/" ? 1 : 0.7,
  }));
}
