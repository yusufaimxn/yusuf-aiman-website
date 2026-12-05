import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionNav } from "@/components/shared/SectionNav";
import { ProjectCard } from "@/components/work/WorkCatalog";
import { SkillIcon } from "@/components/skills/SkillIcon";
import { HUB_URL, skillCategories } from "@/data/portfolio";
import { pageMetadata } from "@/lib/page-seo";
import { PageExtras } from "@/components/seo/PageText";
import { getAboutSections, getAchievements, getExperiences, getPageSeo, getProjects, getResume } from "@/lib/content";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/", {
  title: "Yusuf Aiman | Full-Stack Developer & Software Engineer",
  description: "Yusuf Aiman is a full-stack developer and software engineer in Cyberjaya, Malaysia. Explore his web apps, mobile projects, business systems and experience.",
});

// The home page is a summary of the rest of the site, not a page of its own claims:
// the intro and facts come from About, the work, roles and achievements from Work, and the toolkit from the Resume.
// Change them in the admin and the home page follows.

const SKILL_LABEL = new Map<string, string>(skillCategories.map((item) => [item.id, item.label]));
const pad = (n: number) => String(n).padStart(2, "0");
const firstParagraph = (body = "") => body.split(/\n\s*\n/).map((p) => p.trim()).find(Boolean) ?? "";

function Accent({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/).map((part, i) => (part.startsWith("*") && part.endsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>))}</>;
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="home-more" href={href}>{children}<ArrowUpRight size={14} aria-hidden="true" /></Link>;
}

function Section({ id, index, eyebrow, title, more, wide, children }: { id: string; index: number; eyebrow: string; title: string; more?: ReactNode; wide?: boolean; children: ReactNode }) {
  return <section className={`about-section ${wide ? "home-wide" : ""}`} id={id} aria-labelledby={`${id}-title`}>
    <div className="container about-section-inner">
      <header className="about-section-head">
        <span className="eyebrow">{pad(index)} / {eyebrow}</span>
        <h2 id={`${id}-title`}><Accent text={title} /></h2>
        {more}
      </header>
      <div className="about-section-body">{children}</div>
    </div>
  </section>;
}

export default async function Home() {
  const [about, projects, experiences, achievements, resume, seo] = await Promise.all([getAboutSections(), getProjects(), getExperiences(), getAchievements(), getResume(), getPageSeo("/")]);

  const aboutHero = about.find((section) => section.kind === "hero");
  const story = about.find((section) => section.kind === "text");
  const glance = about.find((section) => section.kind === "facts");
  const current = experiences.find((item) => item.isCurrent);

  // Featured items first, topped up with the rest in admin order.
  const pick = <T extends { featured?: boolean }>(list: T[], count: number) =>
    [...list.filter((item) => item.featured), ...list.filter((item) => !item.featured)].slice(0, count);
  const work = pick(projects, 4);
  const roles = pick(experiences, 4);
  const wins = pick(achievements, 6);

  const sections = [
    (story || glance) && { slug: "now", label: "Now" },
    work.length > 0 && { slug: "work", label: "Selected work" },
    roles.length > 0 && { slug: "experience", label: "Experience" },
    wins.length > 0 && { slug: "achievements", label: "Achievements" },
    resume.skillGroups.length > 0 && { slug: "toolkit", label: "Toolkit" },
    { slug: "next", label: "Contact" },
  ].filter(Boolean) as { slug: string; label: string }[];
  const number = (slug: string) => sections.findIndex((section) => section.slug === slug) + 1;

  const stats = [
    { value: projects.length, label: "Projects", href: "/projects" },
    { value: experiences.length, label: "Roles", href: "/experience" },
    { value: achievements.length, label: "Achievements", href: "/achievements" },
  ];

  return <main className="storefront-home hub-page home-info">
    <section className="sf-hero home-hero"><div className="container sf-hero-inner">
      <div>
        <span className="eyebrow">Hello, I&apos;m Yusuf Aiman</span>
        <h1>I build digital products <em>that work.</em></h1>
        <p>{aboutHero?.body || resume.summary}</p>
        <div className="home-hero-actions">
          <Link className="button button-primary" href="/projects">See my work <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <Link className="button button-secondary" href="/resume">Resume <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <Link className="button button-secondary" href="/contact">Get in touch</Link>
        </div>
        {current && <p className="home-now"><span className="home-now-dot" aria-hidden="true" />Currently {current.title} at {current.organisation}</p>}
      </div>
      <ul className="sf-stats contact-stats" aria-label="The work in numbers">
        {stats.map((stat) => <li key={stat.label}><Link href={stat.href}><strong>{pad(stat.value)}</strong><span>{stat.label}</span></Link></li>)}
      </ul>
    </div></section>

    <SectionNav sections={sections} />

    {(story || glance) && <Section id="now" index={number("now")} eyebrow="Now" title={glance?.title || story?.title || "The short version."} more={<More href="/about">Read my story</More>}>
      {story && <div className="about-prose"><p>{firstParagraph(story.body)}</p></div>}
      {glance && glance.items.length > 0 && <dl className="about-facts">{glance.items.map((item, i) => <div key={i}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>}
    </Section>}

    {work.length > 0 && <Section id="work" index={number("work")} eyebrow="Selected work" title="Things I've *built.*" wide more={<More href="/projects">All {projects.length} projects</More>}>
      <div className="sf-grid home-work-grid">{work.map((project, i) => <ProjectCard key={project.slug} project={project} index={i} />)}</div>
    </Section>}

    {roles.length > 0 && <Section id="experience" index={number("experience")} eyebrow="Experience" title="Learning by *doing.*" more={<More href="/experience">Full timeline</More>}>
      <ol className="about-timeline">{roles.map((role) => <li key={role.slug}>
        <span className="about-timeline-period">{role.period || (role.isCurrent ? "Present" : "")}</span>
        <div><h3><Link href={`/experience/${role.slug}`}>{role.title}</Link></h3>{role.organisation && <p className="about-timeline-sub">{role.organisation}</p>}{role.description && <p>{role.description}</p>}</div>
      </li>)}</ol>
    </Section>}

    {wins.length > 0 && <Section id="achievements" index={number("achievements")} eyebrow="Achievements" title="Milestones along the *way.*" more={<More href="/achievements">All achievements</More>}>
      <ol className="about-list home-wins">{wins.map((item, i) => <li key={item.slug}>
        <span className="about-list-index">{pad(i + 1)}</span>
        <h3><Link href={`/achievements/${item.slug}`}>{item.title}</Link></h3>
        <p>{[item.organisation, item.year || item.category].filter(Boolean).join(" · ")}</p>
      </li>)}</ol>
    </Section>}

    {resume.skillGroups.length > 0 && <Section id="toolkit" index={number("toolkit")} eyebrow="Toolkit" title="What I work *with.*" more={<More href="/skills">All skills</More>}>
      <dl className="about-facts home-toolkit">{resume.skillGroups.map((group) => <div key={group.category}><dt>{SKILL_LABEL.get(group.category) ?? group.category}</dt><dd><ul className="skill-pills">{group.skills.map((item) => <li key={item.slug}><SkillIcon skill={item} />{item.name}</li>)}</ul></dd></div>)}</dl>
    </Section>}

    <Section id="next" index={number("next")} eyebrow="Contact" title="Let's build something *meaningful.*">
      <div className="about-prose"><p>Open to software development work, collaborations and conversations about technology and digital products. Tell me what you&apos;re working on.</p></div>
      <div className="about-actions">
        <Link className="button button-primary" href="/contact">Get in touch <ArrowUpRight size={15} aria-hidden="true" /></Link>
        <Link className="button button-secondary" href="/about">About me</Link>
        <a className="button button-secondary" href={HUB_URL} target="_blank" rel="noreferrer">Visit the Hub <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </Section>
    <PageExtras seo={seo} campaign="home" start={number("next") + 1} />
  </main>;
}
