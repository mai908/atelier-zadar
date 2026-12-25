import type { MetadataRoute } from "next";
import { siteProjectSlugs } from "@/lib/site-content";

const siteUrl = "https://www.atelierzadar.fr";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/realisations",
    "/galerie",
    "/atelier",
    "/contact",
    "/mentions-legales",
    "/confidentialite",
  ];

  return [
    ...pages.map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : 0.6,
    })),
    ...siteProjectSlugs.map((slug) => ({
      url: `${siteUrl}/realisations/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
