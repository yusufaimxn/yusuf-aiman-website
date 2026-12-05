import type { MetadataRoute } from "next";
import { getAchievements, getAllPageSeo, getExperiences, getNoindexSlugs, getProjects } from "@/lib/content";
import { blogPath, getAllPosts, postPath, translationOf } from "@/lib/blog";
import { siteUrl } from "@/lib/seo";

// Every public page, with how often it changes and how it ranks within the site. Project, experience and achievement pages and blog
// articles come from Supabase; items and main pages marked noindex in the admin are left out. Blog pages in English (/blog) and Malay (/ms/blog) list each other as hreflang alternates.
export const revalidate = 600;

const abs = (path: string) => new URL(path, siteUrl).toString();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, experiences, achievements, all, pageSeo, hidden] = await Promise.all([
    getProjects(), getExperiences(), getAchievements(), getAllPosts(), getAllPageSeo(),
    Promise.all([getNoindexSlugs("projects"), getNoindexSlugs("experiences"), getNoindexSlugs("achievements")]),
  ]);
  const [hiddenProjects, hiddenExperiences, hiddenAchievements] = hidden;
  const articles = all.filter((post) => !post.noindex);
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
    ["/privacy-policy", "yearly", 0.3],
    ["/terms", "yearly", 0.3],
  ];
  const blogIndexLanguages = { languages: { en: abs(blogPath("en")), ms: abs(blogPath("ms")) } };
  return [
    ...pages.filter(([path]) => !pageSeo.get(path)?.noindex).map(([path, changeFrequency, priority]) => ({ url: abs(path), lastModified: now, changeFrequency, priority })),
    { url: abs(blogPath("en")), lastModified: now, changeFrequency: "daily" as const, priority: 0.9, alternates: blogIndexLanguages },
    { url: abs(blogPath("ms")), lastModified: now, changeFrequency: "daily" as const, priority: 0.8, alternates: blogIndexLanguages },
    ...projects
      .filter((project) => project.slug !== "omni-systems-internal" && !hiddenProjects.has(project.slug))
      .map((project) => ({
        url: abs(`/projects/${project.slug}`),
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: project.featured ? 0.8 : 0.6,
        ...(project.coverImage ? { images: [project.coverImage] } : {}),
      })),
    ...experiences.filter((item) => !hiddenExperiences.has(item.slug)).map((item) => ({
      url: abs(`/experience/${item.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: item.featured ? 0.6 : 0.5,
    })),
    ...achievements.filter((item) => !hiddenAchievements.has(item.slug)).map((item) => ({
      url: abs(`/achievements/${item.slug}`),
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: item.featured ? 0.6 : 0.5,
      ...(item.coverUrl ? { images: [item.coverUrl] } : {}),
    })),
    ...[...new Set(articles.map((post) => `${blogPath(post.lang)}/category/${post.categorySlug}`))].map((path) => ({
      url: abs(path),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...articles.map((post) => {
      const other = translationOf(post, articles);
      return {
        url: abs(postPath(post.slug, post.lang)),
        lastModified: new Date(post.updatedAt),
        changeFrequency: "monthly" as const,
        priority: post.featured ? 0.8 : 0.7,
        ...(post.coverUrl ? { images: [post.coverUrl] } : {}),
        ...(other ? { alternates: { languages: { [post.lang]: abs(postPath(post.slug, post.lang)), [other.lang]: abs(postPath(other.slug, other.lang)) } } } : {}),
      };
    }),
  ];
}
