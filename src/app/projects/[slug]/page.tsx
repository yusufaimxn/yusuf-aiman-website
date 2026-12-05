import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionNav } from "@/components/shared/SectionNav";
import { SkillIcon } from "@/components/skills/SkillIcon";
import { ProjectCard } from "@/components/work/WorkCatalog";
import { StructuredData } from "@/components/seo/StructuredData";
import type { Project, Skill } from "@/data/portfolio";
import type { DetailItem, ProjectDetails } from "@/data/project-details";
import { getProjectDetails, getProjectSeo, getProjects, getSkills } from "@/lib/content";
import { createBreadcrumbSchema, createPageMetadata, createProjectSchema } from "@/lib/seo";

// Every project has this page. The card fields come from the project row; everything else from projects.details,
// edited in the admin (Projects > Project page). Sections without content are left out.

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

const pad = (n: number) => String(n).padStart(2, "0");
const paragraphs = (text = "") => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const keyOf = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function related(projects: Project[], project: Project) {
  return projects
    .filter((candidate) => candidate.slug !== project.slug)
    .map((candidate) => ({
      candidate,
      score: (candidate.category === project.category ? 5 : 0) + candidate.technologies.filter((t) => project.technologies.includes(t)).length * 2 + (candidate.coverImage ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ candidate }) => candidate);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((item) => item.slug === slug);
  if (!project) return createPageMetadata({ title: "Project not found | Yusuf Aiman", description: "The requested Yusuf Aiman project page could not be found.", path: `/projects/${slug}`, noIndex: true });
  // A search snippet of up to ~160 characters: the card description, topped up from the overview when it is short.
  const [d, seo] = await Promise.all([getProjectDetails(slug), getProjectSeo(slug)]);
  let description = seo.seoDescription || project.description.trim();
  const extra = paragraphs(d.overview || project.summary)[0] ?? "";
  if (!seo.seoDescription && description.length < 120 && extra) description = `${description.replace(/\.?$/, ".")} ${extra}`;
  if (description.length > 160) description = `${description.slice(0, 157).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "")}…`;
  return createPageMetadata({
    title: seo.seoTitle || `${project.name} — Project by Yusuf Aiman`,
    description,
    path: `/projects/${project.slug}`,
    type: "article",
    keywords: [seo.focusKeyword, project.name, project.category, ...project.technologies].filter(Boolean),
    image: project.coverImage ? { url: project.coverImage, alt: `${project.name} by Yusuf Aiman` } : undefined,
    noIndex: seo.noindex || project.slug === "omni-systems-internal",
  });
}

function Prose({ text }: { text?: string }) {
  const list = paragraphs(text);
  return list.length ? <div className="about-prose">{list.map((p, i) => <p key={i}>{p}</p>)}</div> : null;
}

function Points({ items }: { items: string[] }) {
  return <ol className="project-points">{items.map((item, i) => <li key={i}><span>{pad(i + 1)}</span><p>{item}</p></li>)}</ol>;
}

function List({ items }: { items: DetailItem[] }) {
  return <ol className="about-list">{items.map((item, i) => <li key={i}><span className="about-list-index">{pad(i + 1)}</span><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</li>)}</ol>;
}

function Steps({ items }: { items: DetailItem[] }) {
  return <ol className="about-timeline project-steps">{items.map((item, i) => <li key={i}>
    <span className="about-timeline-period">{item.meta || `Step ${pad(i + 1)}`}</span>
    <div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</div>
  </li>)}</ol>;
}

function Section({ id, index, eyebrow, title, wide, children }: { id: string; index: number; eyebrow: string; title: string; wide?: boolean; children: ReactNode }) {
  return <section className={`about-section ${wide ? "home-wide" : ""}`} id={id} aria-labelledby={`${id}-title`}>
    <div className="container about-section-inner">
      <header className="about-section-head"><span className="eyebrow">{pad(index)} / {eyebrow}</span><h2 id={`${id}-title`}>{title}</h2></header>
      <div className="about-section-body">{children}</div>
    </div>
  </section>;
}

/** The project's technologies as skill pills, with the skill's logo when the name matches a skill. */
function StackPills({ names, skills }: { names: string[]; skills: Skill[] }) {
  const byName = new Map(skills.map((skill) => [keyOf(skill.name), skill]));
  return <ul className="skill-pills">{names.map((name) => {
    const skill = byName.get(keyOf(name)) ?? { icon: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") };
    return <li key={name}><SkillIcon skill={skill} />{name}</li>;
  })}</ul>;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const [d, skills, seo] = await Promise.all([getProjectDetails(slug), getSkills(), getProjectSeo(slug)]) as [ProjectDetails, Skill[], Awaited<ReturnType<typeof getProjectSeo>>];

  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const more = related(projects, project);
  const overview = d.overview || project.summary;
  const links = [...(project.liveUrl ? [{ title: "Visit live", url: project.liveUrl }] : []), ...(d.links ?? [])];

  const facts = [
    ["Role", d.role], ["Organisation", d.organisation], ["Year", d.year], ["Type", d.type],
    ["Category", project.category], ["Status", project.status],
  ].filter(([, value]) => value) as [string, string][];

  const blocks: { id: string; label: string; eyebrow: string; title: string; wide?: boolean; body: ReactNode }[] = [];
  const add = (show: unknown, block: (typeof blocks)[number]) => { if (show) blocks.push(block); };

  add(true, { id: "overview", label: "Overview", eyebrow: "Overview", title: "What it is.", body: <>
    <Prose text={overview} />
    {d.background && <div className="project-sub"><p className="project-sub-label">Background</p><Prose text={d.background} /></div>}
    <dl className="about-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </> });
  add(d.challenges?.length, { id: "challenge", label: "Challenge", eyebrow: "Challenge", title: "The problem to solve.", body: <List items={d.challenges ?? []} /> });
  add(d.objectives?.length, { id: "goals", label: "Goals", eyebrow: "Goals", title: "What it set out to do.", body: <Points items={d.objectives ?? []} /> });
  add(d.solution, { id: "solution", label: "Solution", eyebrow: "Solution", title: "The approach.", body: <Prose text={d.solution} /> });
  add(d.features?.length, { id: "features", label: "Features", eyebrow: "Features", title: "What's inside.", body: <List items={d.features ?? []} /> });
  add(project.technologies.length || d.stack?.length, { id: "stack", label: "Stack", eyebrow: "Stack", title: "Built with.", body: <>
    {project.technologies.length > 0 && <StackPills names={project.technologies} skills={skills} />}
    {d.stack && d.stack.length > 0 && <dl className="about-facts project-stack">{d.stack.map((item, i) => <div key={i}>
      <dt>{item.title}{item.meta && <small>{item.meta}</small>}</dt><dd>{item.text}</dd>
    </div>)}</dl>}
  </> });
  add(d.architecture?.length || d.architectureSummary, { id: "architecture", label: "Architecture", eyebrow: "Architecture", title: "How it fits together.", body: <>
    <Prose text={d.architectureSummary} />{d.architecture && d.architecture.length > 0 && <Steps items={d.architecture} />}
  </> });
  add(d.contributions?.length, { id: "role", label: "My role", eyebrow: "My role", title: "What I did.", body: <Points items={d.contributions ?? []} /> });
  add(d.process?.length, { id: "process", label: "Process", eyebrow: "Process", title: "How it was built.", body: <Steps items={d.process ?? []} /> });
  add(d.insights?.length, { id: "insights", label: "Insights", eyebrow: "Engineering", title: "Lessons from the build.", body: <div className="project-insights">
    {(d.insights ?? []).map((insight, i) => <article key={i}>
      <h3><span>{pad(i + 1)}</span>{insight.title}</h3>
      <dl className="about-facts">{([["Challenge", insight.challenge], ["Approach", insight.approach], ["Solution", insight.solution], ["Learning", insight.learning]] as const)
        .filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </article>)}
  </div> });
  add(d.outcomes?.length, { id: "outcome", label: "Outcome", eyebrow: "Outcome", title: "Where it landed.", body: <Points items={d.outcomes ?? []} /> });
  add(d.gallery?.length, { id: "gallery", label: "Gallery", eyebrow: "Gallery", title: "Screens.", wide: true, body: <div className="project-gallery">
    {(d.gallery ?? []).map((item, i) => <figure key={i}>
      {/* eslint-disable-next-line @next/next/no-img-element -- gallery images come from Supabase Storage at any size */}
      <img src={item.image} alt={item.title || `${project.name} screenshot ${i + 1}`} loading="lazy" decoding="async" />
      {(item.title || item.text) && <figcaption>{item.title && <strong>{item.title}</strong>}{item.text && <span>{item.text}</span>}</figcaption>}
    </figure>)}
  </div> });
  // Questions written in the admin (Projects > SEO); also sent to Google as FAQ data below.
  add(seo.faqs.length, { id: "faq", label: "FAQ", eyebrow: "FAQ", title: "Questions people ask.", body: <List items={seo.faqs.map((f) => ({ title: f.q, text: f.a }))} /> });
  add(more.length, { id: "more", label: "More work", eyebrow: "More work", title: "Related projects.", wide: true, body: <>
    <div className="sf-grid home-work-grid">{more.map((item, i) => <ProjectCard key={item.slug} project={item} index={i} />)}</div>
    <nav className="project-pager" aria-label="Previous and next project">
      <Link href={`/projects/${previous.slug}`}><span><ArrowLeft size={14} aria-hidden="true" /> Previous</span><strong>{previous.name}</strong></Link>
      <Link href={`/projects/${next.slug}`} className="is-next"><span>Next <ArrowRight size={14} aria-hidden="true" /></span><strong>{next.name}</strong></Link>
    </nav>
  </> });

  return <>
    <StructuredData data={[createProjectSchema(project, paragraphs(d.overview)[0] || project.description, d.year), createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: project.name, path: `/projects/${project.slug}` }]),
      ...(seo.faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: seo.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : [])]} />
    <main className="storefront-home hub-page project-page">
      <section className="sf-hero project-hero"><div className="container sf-hero-inner">
        <div>
          <Link className="project-back" href="/projects"><ArrowLeft size={14} aria-hidden="true" /> All projects</Link>
          <span className="eyebrow">Project {pad(index + 1)} · {project.category}</span>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
          {links.length > 0 && <div className="home-hero-actions">{links.map((link, i) => <a key={link.url} className={`button ${i === 0 ? "button-primary" : "button-secondary"}`} href={link.url} target="_blank" rel="noreferrer">
            {link.title || host(link.url)} <ArrowUpRight size={15} aria-hidden="true" />
          </a>)}</div>}
        </div>
        <ul className="sf-stats" aria-label="At a glance">
          <li><strong>{d.year || "—"}</strong><span>Year</span></li>
          <li><strong>{project.status === "Completed" ? "Done" : "WIP"}</strong><span>{project.status === "Completed" ? "Completed" : "In development"}</span></li>
          <li><strong>{pad(project.technologies.length)}</strong><span>Technologies</span></li>
        </ul>
      </div></section>

      {project.coverImage && <div className="container project-cover">
        {/* eslint-disable-next-line @next/next/no-img-element -- covers come from Supabase Storage at any size */}
        <img src={project.coverImage} alt={`${project.name} cover`} fetchPriority="high" />
      </div>}

      <SectionNav sections={blocks.map((block) => ({ slug: block.id, label: block.label }))} />

      {blocks.map((block, i) => <Section key={block.id} id={block.id} index={i + 1} eyebrow={block.eyebrow} title={block.title} wide={block.wide}>{block.body}</Section>)}
    </main>
  </>;
}
