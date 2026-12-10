import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const ROUTES = [
  "/",
  "/platform/",
  "/platform/veri5/",
  "/platform/identi5/",
  "/platform/quanti5/",
  "/platform/agenti5/",
  "/solutions/",
  "/why-fidar/",
  "/trust-center/",
  "/company/",
  "/book-a-demo/",
  "/vaulti5/privacy-policy/",
  "/vaulti5/extension-policy/",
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
