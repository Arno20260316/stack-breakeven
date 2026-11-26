import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/stack/", "/compare/", "/calculator/"],
        disallow: ["/go/", "/api/"],
      },
    ],
    sitemap: "https://stackbreakeven.com/sitemap.xml",
  };
}
