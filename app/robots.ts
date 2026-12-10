import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/directory", "/forum", "/world-of-coffee", "/shops/"],
      disallow: ["/api/", "/auth/callback", "/dashboard", "/profile"]
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString()
  };
}
