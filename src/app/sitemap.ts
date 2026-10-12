import type { MetadataRoute } from "next";
import { getProjectSlugs } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getProjectSlugs();
  const now = new Date();

  const base: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, priority: 1, changeFrequency: "weekly", lastModified: now },
    { url: `${siteUrl}/projects`, priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { url: `${siteUrl}/about`, priority: 0.7, changeFrequency: "monthly", lastModified: now },
    { url: `${siteUrl}/contact`, priority: 0.6, changeFrequency: "yearly", lastModified: now },
  ];

  const projects: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${siteUrl}/projects/${slug}`,
    priority: 0.8,
    changeFrequency: "weekly" as const,
    lastModified: now,
  }));

  return [...base, ...projects];
}
