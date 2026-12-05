import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkEntry, entryDescription } from "@/components/work/WorkEntry";
import { getAchievements, getItemSeo } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

// One achievement from the admin's Achievements list. New ones get a page on first visit.
export async function generateStaticParams() {
  return (await getAchievements()).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getAchievements()).find((entry) => entry.slug === slug);
  if (!item) return createPageMetadata({ title: "Achievement not found | Yusuf Aiman", description: "This achievement could not be found.", path: `/achievements/${slug}`, noIndex: true });
  const seo = await getItemSeo("achievements", slug);
  return createPageMetadata({
    title: seo.seoTitle || `${item.title}${item.year ? ` (${item.year})` : ""} | Yusuf Aiman`,
    description: entryDescription(seo, item.description, `${item.category} achievement by Yusuf Aiman${item.organisation ? `, ${item.organisation}` : ""}${item.year ? `, ${item.year}` : ""}.`),
    path: `/achievements/${slug}`,
    type: "article",
    keywords: [seo.focusKeyword, item.title, item.organisation, item.category].filter(Boolean),
    image: item.coverUrl ? { url: item.coverUrl, alt: item.title } : undefined,
    noIndex: seo.noindex,
  });
}

export default async function AchievementPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [all, seo] = await Promise.all([getAchievements(), getItemSeo("achievements", slug)]);
  const item = all.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const related = all.filter((entry) => entry.slug !== slug)
    .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
    .slice(0, 4)
    .map((entry) => ({ title: entry.title, href: `/achievements/${entry.slug}`, meta: [entry.organisation, entry.year].filter(Boolean).join(" · ") }));
  return <WorkEntry kind="achievements" slug={slug} title={item.title} seo={seo} related={related}
    eyebrow={item.category} lede={item.organisation} description={item.description} linkUrl={item.linkUrl} image={item.coverUrl}
    stats={[[item.year || "—", "Year"], [item.category, "Category"]]} />;
}
