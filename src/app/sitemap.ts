import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

// Every public page, with how often it changes and how it ranks within the site. Project pages come from Supabase.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const now = new Date();
  const pages: [string, MetadataRoute.Sitemap[number]["changeFrequency"], number][] = [
    ["/", "weekly", 1],
    ["/about", "monthly", 0.9],
    ["/projects", "weekly", 0.9],
    ["/resume", "monthly", 0.8],
    ["/experience", "monthly", 0.7],
    ["/skills", "monthly", 0.7],
    ["/achievements", "monthly", 0.6],
    ["/contact", "yearly", 0.6],
  ];
  return [
    ...pages.map(([path, changeFrequency, priority]) => ({ url: new URL(path, siteUrl).toString(), lastModified: now, changeFrequency, priority })),
    ...projects
      .filter((project) => project.slug !== "omni-systems-internal")
      .map((project) => ({
        url: new URL(`/projects/${project.slug}`, siteUrl).toString(),
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: project.featured ? 0.8 : 0.6,
        ...(project.coverImage ? { images: [project.coverImage] } : {}),
      })),
  ];
}
