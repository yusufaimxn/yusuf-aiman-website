import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SkillPills, WorkEntry, entryDescription } from "@/components/work/WorkEntry";
import { getExperiences, getItemSeo, getSkills } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

// One role from the admin's Experience list. New roles get a page on first visit.
export async function generateStaticParams() {
  return (await getExperiences()).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getExperiences()).find((entry) => entry.slug === slug);
  if (!item) return createPageMetadata({ title: "Experience not found | Yusuf Aiman", description: "This experience could not be found.", path: `/experience/${slug}`, noIndex: true });
  const seo = await getItemSeo("experiences", slug);
  const at = item.organisation ? ` at ${item.organisation}` : "";
  return createPageMetadata({
    title: seo.seoTitle || `${item.title}${at} | Yusuf Aiman`,
    description: entryDescription(seo, item.description, `Yusuf Aiman's role as ${item.title}${at}${item.period ? `, ${item.period}` : ""}.`),
    path: `/experience/${slug}`,
    type: "article",
    keywords: [seo.focusKeyword, item.title, item.organisation, item.category, ...item.skills].filter(Boolean),
    image: item.logoUrl ? { url: item.logoUrl, alt: item.organisation || item.title } : undefined,
    noIndex: seo.noindex,
  });
}

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [all, skills, seo] = await Promise.all([getExperiences(), getSkills(), getItemSeo("experiences", slug)]);
  const item = all.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const related = all.filter((entry) => entry.slug !== slug)
    .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
    .slice(0, 4)
    .map((entry) => ({ title: entry.title, href: `/experience/${entry.slug}`, meta: [entry.organisation, entry.period].filter(Boolean).join(" · ") }));
  return <WorkEntry kind="experience" slug={slug} title={item.title} seo={seo} related={related}
    eyebrow={`${item.category}${item.isCurrent ? " · Current" : ""}`}
    lede={[item.organisation, item.period].filter(Boolean).join(" · ")}
    description={item.description} linkUrl={item.linkUrl}
    stats={[[item.isCurrent ? "Now" : "Past", item.isCurrent ? "Current role" : "Role"], [String(item.skills.length).padStart(2, "0"), "Skills"]]}
    extra={item.skills.length ? { id: "skills", label: "Skills", title: "What I used.", body: <SkillPills names={item.skills} skills={skills} /> } : undefined}
    schema={{ "@context": "https://schema.org", "@type": "OrganizationRole", roleName: item.title, startDate: undefined,
      memberOf: item.organisation ? { "@type": "Organization", name: item.organisation, ...(item.linkUrl ? { url: item.linkUrl } : {}) } : undefined,
      description: item.description }} />;
}
