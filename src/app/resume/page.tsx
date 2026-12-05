import Link from "next/link";
import type { ReactNode } from "react";
import { SectionNav } from "@/components/shared/SectionNav";
import { ResumePdfButton } from "@/components/resume/ResumePdfButton";
import { skillCategories } from "@/data/portfolio";
import { pageMetadata } from "@/lib/page-seo";
import { PageExtras } from "@/components/seo/PageText";
import { getPageSeo, getResume } from "@/lib/content";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/resume", {
  title: "Resume | Yusuf Aiman — Full-Stack Developer",
  description: "View Yusuf Aiman's professional resume: experience, projects, education, skills and achievements.",
});

// The resume is built in the admin (Resume builder). This page lays it out in a standard resume format:
// header, summary, experience, projects, education, skills, achievements, additional information.
// On screen it sits in the site's theme; printed (or saved as PDF) it becomes a plain A4 document.

const SKILL_LABEL = new Map<string, string>(skillCategories.map((item) => [item.id, item.label]));
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const lines = (value = "") => value.split("\n").map((line) => line.trim()).filter(Boolean);
const monthYear = (iso?: string) => (iso ? new Intl.DateTimeFormat("en-MY", { month: "long", year: "numeric" }).format(new Date(iso)) : "");

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="resume-section" id={id} aria-labelledby={`${id}-title`}><h2 id={`${id}-title`}>{title}</h2>{children}</section>;
}

function Entry({ title, sub, side, bullets, text }: { title: ReactNode; sub?: ReactNode; side?: string; bullets?: string[]; text?: string }) {
  return <article className="resume-entry">
    <header><div><h3>{title}</h3>{sub && <p className="resume-entry-sub">{sub}</p>}</div>{side && <span className="resume-entry-side">{side}</span>}</header>
    {bullets && bullets.length > 0 ? <ul>{bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul> : text ? <p className="resume-entry-text">{text}</p> : null}
  </article>;
}

export default async function ResumePage() {
  const [resume, seo] = await Promise.all([getResume(), getPageSeo("/resume")]);
  const updated = monthYear(resume.updatedAt) || "October 2026";
  const fileName = `${resume.fullName.replace(/[^A-Za-z0-9]+/g, "_")}_Resume.pdf`;
  const contact = [
    resume.location && { label: resume.location },
    resume.email && { label: resume.email, href: `mailto:${resume.email}` },
    resume.phone && { label: resume.phone, href: `tel:${resume.phone.replace(/\s+/g, "")}` },
    resume.website && { label: host(resume.website), href: resume.website },
    resume.linkedin && { label: host(resume.linkedin).replace(/^linkedin\.com\//, "linkedin.com/"), href: resume.linkedin },
    resume.github && { label: host(resume.github), href: resume.github },
  ].filter(Boolean) as { label: string; href?: string }[];

  const sections = [
    resume.summary && { slug: "resume-summary", label: "Summary" },
    resume.experiences.length > 0 && { slug: "resume-experience", label: "Experience" },
    resume.projects.length > 0 && { slug: "resume-projects", label: "Projects" },
    resume.education.length > 0 && { slug: "resume-education", label: "Education" },
    resume.skillGroups.length > 0 && { slug: "resume-skills", label: "Skills" },
    resume.achievements.length > 0 && { slug: "resume-achievements", label: "Achievements" },
    resume.additional.length > 0 && { slug: "resume-additional", label: "Additional" },
  ].filter(Boolean) as { slug: string; label: string }[];

  return <main className="storefront-home hub-page resume-page">
    <section className="sf-hero resume-hero"><div className="container sf-hero-inner">
      <div>
        <span className="eyebrow">Resume</span>
        <h1>The <em>resume.</em></h1>
        <p>{resume.headline}{resume.location ? ` · ${resume.location}` : ""}. Read it here, or download it as a PDF.</p>
      </div>
      <ul className="sf-stats" aria-label="At a glance">
        <li><strong>{resume.experiences.length}</strong><span>Roles</span></li>
        <li><strong>{resume.projects.length}</strong><span>Projects</span></li>
        <li><strong>{updated.split(" ")[0].slice(0, 3)} {updated.split(" ")[1]}</strong><span>Updated</span></li>
      </ul>
    </div></section>

    <SectionNav sections={sections} className="resume-nav" actions={<>
      <Link className="button button-secondary resume-nav-contact" href="/contact">Contact</Link>
      <ResumePdfButton pdfUrl={resume.pdfUrl} fileName={fileName} />
    </>} />

    <div className="container resume-wrap">
      <article className="resume-doc" aria-label={`Resume of ${resume.fullName}`}>
        <header className="resume-head">
          <h2 className="resume-name">{resume.fullName}</h2>
          {resume.headline && <p className="resume-headline">{resume.headline}</p>}
          {contact.length > 0 && <ul className="resume-contact">{contact.map((item) => <li key={item.label}>{item.href ? <a href={item.href}>{item.label}</a> : item.label}</li>)}</ul>}
        </header>

        {resume.summary && <Section id="resume-summary" title="Summary"><p className="resume-summary">{resume.summary}</p></Section>}

        {resume.experiences.length > 0 && <Section id="resume-experience" title="Experience">
          {resume.experiences.map(({ item, bullets }) => <Entry key={item.slug} title={item.title} sub={item.organisation} side={item.period || (item.isCurrent ? "Present" : "")} bullets={bullets} text={item.description} />)}
        </Section>}

        {resume.projects.length > 0 && <Section id="resume-projects" title="Projects">
          {resume.projects.map(({ item, bullets }) => <Entry key={item.slug}
            title={<Link href={`/projects/${item.slug}`}>{item.name}</Link>}
            sub={<>{item.category}{item.technologies.length > 0 && <span className="resume-tech"> · {item.technologies.slice(0, 5).join(", ")}</span>}</>}
            side={item.status === "Completed" ? "" : item.status} bullets={bullets} text={item.description} />)}
        </Section>}

        {resume.education.length > 0 && <Section id="resume-education" title="Education">
          {resume.education.map((item, i) => <Entry key={i} title={item.title} sub={item.subtitle} side={item.meta} bullets={lines(item.text)} />)}
        </Section>}

        {resume.skillGroups.length > 0 && <Section id="resume-skills" title="Skills">
          <dl className="resume-rows">{resume.skillGroups.map((group) => <div key={group.category}><dt>{SKILL_LABEL.get(group.category) ?? group.category}</dt><dd>{group.skills.map((item) => item.name).join(", ")}</dd></div>)}</dl>
        </Section>}

        {resume.achievements.length > 0 && <Section id="resume-achievements" title="Achievements">
          <ul className="resume-awards">{resume.achievements.map((item) => <li key={item.slug}>
            <div><strong>{item.title}</strong>{item.organisation && <span> — {item.organisation}</span>}</div>{item.year && <span className="resume-entry-side">{item.year}</span>}
          </li>)}</ul>
        </Section>}

        {resume.additional.length > 0 && <Section id="resume-additional" title="Additional">
          <dl className="resume-rows">{resume.additional.map((item, i) => <div key={i}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>
        </Section>}

        <footer className="resume-foot">Updated {updated}</footer>
      </article>
    </div>
    <PageExtras seo={seo} campaign="resume" />
  </main>;
}
