import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    // Crawlers only accept a full address here.
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
