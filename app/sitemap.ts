import type { MetadataRoute } from "next";
import { listSlugs } from "@/lib/content";
import { nav, site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...nav.map((item) => item.href),
    "/how-this-site-is-built/",
    ...listSlugs("case-studies").map((slug) => `/case-studies/${slug}/`),
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
