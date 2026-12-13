import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    // The page that approval emails link to isn't for search engines.
    rules: { userAgent: "*", allow: "/", disallow: "/reviews/" },
    // Crawlers only accept a full address here.
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
