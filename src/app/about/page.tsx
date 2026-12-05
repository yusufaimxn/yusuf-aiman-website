import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionNav } from "@/components/shared/SectionNav";
import type { AboutSection } from "@/data/about";
import { getAboutSections, getPageSeo } from "@/lib/content";
import { StructuredData } from "@/components/seo/StructuredData";
import { pageMetadata } from "@/lib/page-seo";
import { PageExtras } from "@/components/seo/PageText";
import { createBreadcrumbSchema, createProfilePageSchema } from "@/lib/seo";

const DESCRIPTION = "Learn about Yusuf Aiman's journey through technology, entrepreneurship, education, leadership, and software development.";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/about", {
  title: "About Yusuf Aiman | Developer, Founder & Entrepreneur",
  description: DESCRIPTION,
  type: "profile",
});

// Every word of this page comes from the admin (About sections). In titles, *words* become the italic accent.
function Accent({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/).map((part, i) => (part.startsWith("*") && part.endsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>))}</>;
}

const paragraphs = (body: string) => body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const pad = (n: number) => String(n).padStart(2, "0");

function Body({ section }: { section: AboutSection }) {
  const intro = paragraphs(section.body).map((p, i) => <p key={i}>{p}</p>);
  switch (section.kind) {
    case "facts":
      return <>{intro.length > 0 && <div className="about-prose">{intro}</div>}<dl className="about-facts">{section.items.map((item, i) => <div key={i}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl></>;
    case "timeline":
      return <>{intro.length > 0 && <div className="about-prose">{intro}</div>}<ol className="about-timeline">{section.items.map((item, i) => <li key={i}>
        <span className="about-timeline-period">{item.meta}</span>
        <div><h3>{item.title}</h3>{item.subtitle && <p className="about-timeline-sub">{item.subtitle}</p>}{item.text && <p>{item.text}</p>}</div>
      </li>)}</ol></>;
    case "list":
      return <>{intro.length > 0 && <div className="about-prose">{intro}</div>}<ol className="about-list">{section.items.map((item, i) => <li key={i}>
        <span className="about-list-index">{pad(i + 1)}</span><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}
      </li>)}</ol></>;
    default:
      return <div className="about-prose">{intro}</div>;
  }
}

export default async function AboutPage() {
  const [all, seo] = await Promise.all([getAboutSections(), getPageSeo("/about")]);
  const hero = all.find((section) => section.kind === "hero");
  const sections = all.filter((section) => section.kind !== "hero");
  const actions: ReactNode = <div className="about-actions">
    <Link className="button button-primary" href="/projects">See my work <ArrowUpRight size={15} /></Link>
    <Link className="button button-secondary" href="/resume">Resume <ArrowUpRight size={15} /></Link>
    <Link className="button button-secondary" href="/contact">Get in touch <ArrowUpRight size={15} /></Link>
  </div>;

  return <>
  <StructuredData data={[createProfilePageSchema("/about", DESCRIPTION), createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])]} />
  <main className="storefront-home hub-page about-info">
    <section className="sf-hero"><div className="container sf-hero-inner">
      <div>
        <span className="eyebrow">{hero?.eyebrow || "About"}</span>
        <h1><Accent text={hero?.title || "About"} /></h1>
        {hero?.body && <p>{hero.body}</p>}
      </div>
      {hero && hero.items.length > 0 && <ul className="sf-stats" aria-label="At a glance">{hero.items.map((item, i) => <li key={i}><strong>{item.title}</strong><span>{item.meta}</span></li>)}</ul>}
    </div></section>

    {sections.length > 0 && <SectionNav sections={sections.map((section) => ({ slug: section.slug, label: section.eyebrow || section.title.replace(/\*/g, "") }))} />}

    {sections.map((section, index) => <section className="about-section" id={section.slug} key={section.slug} aria-labelledby={`${section.slug}-title`}>
      <div className="container about-section-inner">
        <header className="about-section-head">
          <span className="eyebrow">{pad(index + 1)} / {section.eyebrow}</span>
          <h2 id={`${section.slug}-title`}><Accent text={section.title} /></h2>
        </header>
        <div className="about-section-body">
          <Body section={section} />
          {index === sections.length - 1 && actions}
        </div>
      </div>
    </section>)}
    <PageExtras seo={seo} campaign="about" start={sections.length + 1} />
  </main>
  </>;
}
