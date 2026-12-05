import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SectionNav } from "@/components/shared/SectionNav";
import { SkillIcon } from "@/components/skills/SkillIcon";
import { StructuredData } from "@/components/seo/StructuredData";
import { DetailSection, FaqList, RichText, faqSchema } from "@/components/seo/PageText";
import type { Skill } from "@/data/portfolio";
import type { ItemSeo } from "@/lib/content";
import { createBreadcrumbSchema } from "@/lib/seo";

// The page of one experience (/experience/<slug>) or achievement (/achievements/<slug>). Its main text, FAQ and SEO
// fields are written in the admin; without them the page shows the card's description.

export type EntryLink = { title: string; href: string; meta?: string };

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
const keyOf = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");
const pad = (n: number) => String(n).padStart(2, "0");

/** A card description that is too short for a search snippet is topped up with what and where. */
export function entryDescription(seo: ItemSeo, description: string, extra: string) {
  if (seo.seoDescription) return seo.seoDescription;
  let text = description.trim();
  const longer = `${text.replace(/\.?$/, ".")} ${extra}`.trim();
  if (text.length < 120 && extra && longer.length <= 160) text = longer;
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "")}…` : text;
}

export function SkillPills({ names, skills }: { names: string[]; skills: Skill[] }) {
  const byName = new Map(skills.map((skill) => [keyOf(skill.name), skill]));
  return <ul className="skill-pills">{names.map((name) => {
    const skill = byName.get(keyOf(name)) ?? { icon: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") };
    return <li key={name}><SkillIcon skill={skill} />{name}</li>;
  })}</ul>;
}

export async function WorkEntry({ kind, slug, title, eyebrow, lede, description, linkUrl, image, stats, seo, extra, related, schema }: {
  kind: "experience" | "achievements"; slug: string; title: string; eyebrow: string; lede: string; description: string;
  linkUrl?: string; image?: string; stats: [string, string][]; seo: ItemSeo;
  extra?: { id: string; label: string; title: string; body: ReactNode };
  related: EntryLink[]; schema?: Record<string, unknown>;
}) {
  const listPath = `/${kind}`;
  const listName = kind === "experience" ? "Experience" : "Achievements";
  const blocks: { id: string; label: string; title: string; body: ReactNode }[] = [
    { id: "overview", label: "Overview", title: "What it was.", body: seo.content ? <RichText markdown={seo.content} campaign={`${kind}/${slug}`} /> : <div className="about-prose">{description.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div> },
    ...(extra ? [extra] : []),
    ...(seo.faqs.length ? [{ id: "faq", label: "FAQ", title: "Questions people ask.", body: <FaqList faqs={seo.faqs} /> }] : []),
    ...(related.length ? [{ id: "more", label: "More", title: `More ${listName.toLowerCase()}.`, body: <ol className="about-list">{related.map((item, i) => <li key={item.href}>
      <span className="about-list-index">{pad(i + 1)}</span><h3><Link href={item.href}>{item.title}</Link></h3>{item.meta && <p>{item.meta}</p>}
    </li>)}</ol> }] : []),
  ];
  return <>
    <StructuredData data={[
      createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: listName, path: listPath }, { name: title, path: `${listPath}/${slug}` }]),
      ...(schema ? [schema] : []),
      ...(seo.faqs.length ? [faqSchema(seo.faqs)] : []),
    ]} />
    <main className="storefront-home hub-page project-page work-entry">
      <section className="sf-hero project-hero"><div className="container sf-hero-inner">
        <div>
          <Link className="project-back" href={listPath}><ArrowLeft size={14} aria-hidden="true" /> All {listName.toLowerCase()}</Link>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {lede && <p>{lede}</p>}
          {linkUrl && <div className="home-hero-actions"><a className="button button-primary" href={linkUrl} target="_blank" rel="noreferrer">{host(linkUrl)} <ArrowUpRight size={15} aria-hidden="true" /></a></div>}
        </div>
        <ul className="sf-stats" aria-label="At a glance">{stats.map(([value, label]) => <li key={label}><strong>{value}</strong><span>{label}</span></li>)}</ul>
      </div></section>
      {image && <div className="container project-cover">
        {/* eslint-disable-next-line @next/next/no-img-element -- covers come from Supabase Storage at any size */}
        <img src={image} alt={title} fetchPriority="high" />
      </div>}
      <SectionNav sections={blocks.map((block) => ({ slug: block.id, label: block.label }))} />
      {blocks.map((block, i) => <DetailSection key={block.id} id={block.id} index={i + 1} eyebrow={block.label} title={block.title}>{block.body}</DetailSection>)}
    </main>
  </>;
}
