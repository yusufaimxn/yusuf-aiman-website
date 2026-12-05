"use client";

// The Work catalogue: projects, experience, skills and achievements on one page, laid out like the hub's home.
// Everything shown comes from the loaders in lib/content.ts, so whatever is added in the admin appears here.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowDownUp, ArrowUpRight, Check, ChevronDown, LayoutGrid, List, Search, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { skillCategories, type Project, type Skill } from "@/data/portfolio";
import type { Experience } from "@/data/experiences";
import type { WorkAchievement } from "@/lib/content";
import { SkillIcon } from "@/components/skills/SkillIcon";

export const WORK_TABS = ["projects", "experience", "skills", "achievements"] as const;
export type WorkTab = (typeof WORK_TABS)[number];

const LABEL: Record<WorkTab, string> = { projects: "Projects", experience: "Experience", skills: "Skills", achievements: "Achievements" };
const NOUN: Record<WorkTab, [string, string]> = { projects: ["project", "projects"], experience: ["role", "roles"], skills: ["skill", "skills"], achievements: ["achievement", "achievements"] };
const TITLE: Record<WorkTab, string> = {
  projects: "Software Development Projects | Yusuf Aiman",
  experience: "Experience | Yusuf Aiman — Software Developer",
  skills: "Technical Skills & Technologies | Yusuf Aiman",
  achievements: "Achievements & Leadership | Yusuf Aiman",
};
const SKILL_LABEL = new Map<string, string>(skillCategories.map((item) => [item.id, item.label]));
const skillLabel = (category: string) => SKILL_LABEL.get(category) ?? category;
const pathFor = (tab: WorkTab) => `/${tab}`;
const tabFromPath = (path: string): WorkTab => {
  const first = path.split("/").filter(Boolean)[0];
  return (WORK_TABS as readonly string[]).includes(first) ? (first as WorkTab) : "projects";
};
const initials = (text: string) => text.split(/\s+/).filter((word) => /^[A-Za-z0-9]/.test(word)).slice(0, 2).map((word) => word[0].toUpperCase()).join("");

type Sort = "default" | "featured" | "az";
const SORT_OPTIONS: [Sort, string][] = [["default", "Recommended"], ["featured", "Featured first"], ["az", "A – Z"]];

type Item = { key: string; name: string; category: string; featured: boolean; card: (index: number) => ReactNode };

function sortItems(list: Item[], sort: Sort) {
  if (sort === "az") return [...list].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "featured") return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  return list;
}

// ---------- Cards (the hub's storefront card) ----------
function CardShell({ index, className = "", media, title, href, external, text, tags, status, action }: {
  index: number; className?: string; media: ReactNode; title: string; href?: string; external?: boolean;
  text?: string; tags: string[]; status: ReactNode; action?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const titleNode = href
    ? external ? <a href={href} target="_blank" rel="noreferrer">{title}</a> : <Link href={href}>{title}</Link>
    : title;
  return <motion.article className={`sf-card ${className}`} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.03 }}>
    {media}
    <div className="sf-card-body">
      <h3>{titleNode}</h3>
      <p>{text}</p>
      <div className="sf-tags">{tags.filter(Boolean).slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}</div>
    </div>
    <div className="sf-card-foot"><div className="sf-card-status">{status}</div>{action && <div className="sf-card-actions">{action}</div>}</div>
  </motion.article>;
}

function Badges({ category, flag }: { category: string; flag?: string | false }) {
  return <><span className="sf-badge">{category}</span>{flag && <span className="sf-flag">{flag}</span>}</>;
}

function CoverMedia({ cover, code, children }: { cover?: string; code: string; children: ReactNode }) {
  return <div className={`svc-card-media ${cover ? "has-cover" : ""}`} aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element -- covers come from Supabase Storage at any size */}
    {cover ? <img src={cover} alt="" loading="lazy" decoding="async" /> : <span className="svc-code">{code}</span>}
    {children}
  </div>;
}

function ActionLink({ href, external, children }: { href: string; external?: boolean; children: ReactNode }) {
  const content = <>{children} <ArrowUpRight className="icon" aria-hidden="true" /></>;
  return external
    ? <a className="button button-primary" href={href} target="_blank" rel="noreferrer">{content}</a>
    : <Link className="button button-primary" href={href}>{content}</Link>;
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  // Every project has its own page.
  const href = `/projects/${project.slug}`;
  const done = project.status === "Completed";
  return <CardShell index={index} className="svc-card work-card" href={href}
    media={<CoverMedia cover={project.coverImage} code={initials(project.name)}><Badges category={project.category} flag={project.featured && "Featured"} /></CoverMedia>}
    title={project.name} text={project.description} tags={project.technologies}
    status={<span className={`sf-price ${done ? "is-free" : "is-soon"}`}>{project.status}</span>}
    action={<ActionLink href={href}>View project</ActionLink>} />;
}

function ExperienceCard({ experience, index }: { experience: Experience; index: number }) {
  const media = experience.logoUrl
    ? <div className="sf-card-media app-card-media" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- logos come from Supabase Storage */}
        <span className="application-logo-frame"><img src={experience.logoUrl} alt="" loading="lazy" decoding="async" /></span>
        <Badges category={experience.category} flag={experience.isCurrent && "Current"} />
      </div>
    : <CoverMedia code={initials(experience.organisation || experience.title)}><Badges category={experience.category} flag={experience.isCurrent && "Current"} /></CoverMedia>;
  const href = `/experience/${experience.slug}`;
  return <CardShell index={index} className={experience.logoUrl ? "app-card work-card" : "svc-card work-card"} href={href}
    media={media} title={experience.title} text={experience.description} tags={[experience.organisation, ...experience.skills]}
    status={<span className={`sf-price ${experience.isCurrent ? "is-free" : "is-soon"}`}>{experience.period || (experience.isCurrent ? "Present" : experience.organisation)}</span>}
    action={<ActionLink href={href}>View role</ActionLink>} />;
}

function SkillCard({ skill, index }: { skill: Skill; index: number }) {
  return <CardShell index={index} className="app-card work-card"
    media={<div className="sf-card-media app-card-media" aria-hidden="true"><span className="application-logo-frame"><SkillIcon skill={skill} large /></span><Badges category={skillLabel(skill.primaryCategory)} flag={skill.featured && "Featured"} /></div>}
    title={skill.name} text={skill.description} tags={skill.keywords}
    status={<span className={`sf-price ${skill.verificationStatus === "project_based" ? "is-soon" : "is-free"}`}>{skill.verificationStatus === "project_based" ? "Project based" : "Verified"}</span>} />;
}

function AchievementCard({ achievement, index }: { achievement: WorkAchievement; index: number }) {
  const href = `/achievements/${achievement.slug}`;
  return <CardShell index={index} className="svc-card work-card" href={href}
    media={<CoverMedia cover={achievement.coverUrl} code={achievement.year || initials(achievement.title)}><Badges category={achievement.category} flag={achievement.featured && "Featured"} /></CoverMedia>}
    title={achievement.title} text={achievement.description} tags={[achievement.organisation]}
    status={<span className="sf-price is-soon">{achievement.year || achievement.organisation}</span>}
    action={<ActionLink href={href}>View</ActionLink>} />;
}

// ---------- Hub controls ----------
function ControlSelect<T extends string>({ icon, label, value, defaultValue, onChange, options }: {
  icon: ReactNode; label: string; value: T; defaultValue: T; onChange: (value: T) => void; options: [T, string, number?][];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const current = options.find(([option]) => option === value) ?? options[0];
  const focusTrigger = () => rootRef.current?.querySelector<HTMLButtonElement>(".sf-sort-trigger")?.focus();
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); focusTrigger(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  const choose = (next: T) => { onChange(next); setOpen(false); focusTrigger(); };
  const onListKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...(listRef.current?.querySelectorAll("button") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return <div className={`sf-sort ${value !== defaultValue ? "is-set" : ""} ${open ? "is-open" : ""}`} ref={rootRef}>
    <button className="sf-sort-trigger" type="button" onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${current[1]}`} title={label}>
      <span className="sf-sort-label">{label}</span><span className="sf-sort-value">{current[1]}</span><ChevronDown className="icon" aria-hidden="true" /><span className="sf-sort-icon">{icon}</span>
    </button>
    {open && <div className="sf-menu" role="listbox" aria-label={label} ref={listRef} onKeyDown={onListKey}>
      <div className="sf-menu-head">{label}</div>
      {options.map(([option, text, count]) => <button key={option} type="button" role="option" aria-selected={option === value} className={option === value ? "is-active" : ""} onClick={() => choose(option)}>
        <span>{text}</span><span className="sf-menu-end">{count != null && <small>{count}</small>}{option === value && <Check className="icon" aria-hidden="true" />}</span>
      </button>)}
    </div>}
  </div>;
}

// ---------- Catalogue ----------
// Grid or list view. The choice is kept in this browser; the server always renders the grid.
type View = "grid" | "list";
const VIEW_KEY = "work-catalog-view";

function ViewToggle({ value, onChange }: { value: View; onChange: (view: View) => void }) {
  const options: [View, string, ReactNode][] = [
    ["grid", "Grid view", <LayoutGrid key="grid" className="icon" aria-hidden="true" />],
    ["list", "List view", <List key="list" className="icon" aria-hidden="true" />],
  ];
  return <div className="sf-view" role="group" aria-label="View">
    {options.map(([view, label, icon]) => <button key={view} type="button" aria-pressed={value === view} aria-label={label} title={label} onClick={() => onChange(view)}>{icon}</button>)}
  </div>;
}

export function WorkCatalog({ projects, experiences, skills, achievements, initialTab, titles, extras }: {
  projects: Project[]; experiences: Experience[]; skills: Skill[]; achievements: WorkAchievement[]; initialTab: WorkTab;
  /** Page titles and end-of-page text from the admin's Page SEO, per tab (WorkPage renders them on the server). */
  titles?: Partial<Record<WorkTab, string>>; extras?: Partial<Record<WorkTab, ReactNode>>;
}) {
  // The tab is the URL: switching uses history.pushState, which Next keeps in step with usePathname.
  const pathname = usePathname();
  const [tab, setTabState] = useState<WorkTab>(initialTab);
  useEffect(() => { if (pathname) setTabState(tabFromPath(pathname)); }, [pathname]);
  const [filters, setFilters] = useState<Record<WorkTab, string>>({ projects: "All", experience: "All", skills: "All", achievements: "All" });
  const [sorts, setSorts] = useState<Record<WorkTab, Sort>>({ projects: "default", experience: "default", skills: "default", achievements: "default" });
  const catalogRef = useRef<HTMLElement>(null);
  const [view, setViewState] = useState<View>("grid");
  useEffect(() => {
    try { if (localStorage.getItem(VIEW_KEY) === "list") setViewState("list"); } catch { /* private mode */ }
  }, []);
  const setView = (next: View) => {
    setViewState(next);
    try { localStorage.setItem(VIEW_KEY, next); } catch { /* private mode */ }
  };

  const sections = useMemo<Record<WorkTab, Item[]>>(() => ({
    projects: projects.map((project) => ({ key: project.slug, name: project.name, category: project.category, featured: Boolean(project.featured), card: (i) => <ProjectCard key={project.slug} project={project} index={i} /> })),
    experience: experiences.map((experience) => ({ key: experience.slug, name: experience.title, category: experience.category, featured: experience.featured || experience.isCurrent, card: (i) => <ExperienceCard key={experience.slug} experience={experience} index={i} /> })),
    skills: skills.map((skill) => ({ key: skill.slug, name: skill.name, category: skill.primaryCategory, featured: skill.featured, card: (i) => <SkillCard key={skill.slug} skill={skill} index={i} /> })),
    achievements: achievements.map((achievement) => ({ key: achievement.slug, name: achievement.title, category: achievement.category, featured: achievement.featured, card: (i) => <AchievementCard key={achievement.slug} achievement={achievement} index={i} /> })),
  }), [projects, experiences, skills, achievements]);

  const setTab = (next: WorkTab) => {
    if (next === tab) return;
    setTabState(next);
    window.history.pushState(null, "", pathFor(next));
    const el = catalogRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => { document.title = titles?.[tab] || TITLE[tab]; }, [tab, titles]);

  const items = sections[tab];
  const filter = filters[tab];
  const sort = sorts[tab];
  const categories = [...new Set(items.map((item) => item.category))];
  const labelOf = (category: string) => (tab === "skills" ? skillLabel(category) : category);
  const list = sortItems(items.filter((item) => filter === "All" || item.category === filter), sort);
  const noun = NOUN[tab][list.length === 1 ? 0 : 1];
  const setFilter = (value: string) => setFilters({ ...filters, [tab]: value });
  const clearFilters = () => setFilter("All");

  const controls = <div className="sf-controls">
    <ControlSelect icon={<LayoutGrid className="icon" aria-hidden="true" />} label="Category" value={filter} defaultValue="All" onChange={setFilter}
      options={[["All", `All ${NOUN[tab][1]}`, items.length], ...categories.map((category): [string, string, number] => [category, labelOf(category), items.filter((item) => item.category === category).length])]} />
    <ControlSelect<Sort> icon={<ArrowDownUp className="icon" aria-hidden="true" />} label="Sort" value={sort} defaultValue="default" onChange={(value) => setSorts({ ...sorts, [tab]: value })} options={SORT_OPTIONS} />
    <ViewToggle value={view} onChange={setView} />
  </div>;

  return <main className="storefront-home hub-page work-catalog">
    <section className="sf-hero"><div className="container sf-hero-inner">
      <div><span className="eyebrow">Work</span><h1>Built, led, <em>learned.</em></h1><p>Projects, experience, skills and achievements in one place.</p></div>
      <ul className="sf-stats" aria-label="At a glance">{WORK_TABS.map((t) => <li key={t}>
        <button type="button" className={t === tab ? "is-active" : ""} aria-pressed={t === tab} onClick={() => setTab(t)}><strong>{sections[t].length}</strong><span>{LABEL[t]}</span></button>
      </li>)}</ul>
    </div></section>

    <section id="catalog" className="sf-catalog" aria-label={`${LABEL[tab]} catalogue`} ref={catalogRef}>
      <div className="sf-bar"><div className="container sf-bar-inner">
        <div className="sf-tabs hub-tabs" role="tablist" aria-label="Sections">{WORK_TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{LABEL[t]}<small>{sections[t].length}</small></button>)}</div>
        <div className="hub-bar-controls">{controls}</div>
      </div></div>
      <div className="container sf-catalog-body">
        <div className="sf-results">
          <span>Showing <strong>{list.length}</strong> {noun}{filter !== "All" && <> in {labelOf(filter)}</>}</span>
          {filter !== "All" && <button className="clear-filters" type="button" onClick={clearFilters}>Clear <X className="icon" aria-hidden="true" /></button>}
          <div className="hub-inline-controls">{controls}</div>
        </div>
        {list.length
          ? <div className={`sf-grid${view === "list" ? " is-list" : ""}`}>{list.map((item, i) => item.card(i))}</div>
          : <div className="work-empty"><Search className="icon" aria-hidden="true" /><h3>No {NOUN[tab][1]} yet.</h3><p>{filter !== "All" ? "Try another category." : "New entries will appear here."}</p>{filter !== "All" && <button className="empty-clear" type="button" onClick={clearFilters}>Clear filters <X className="icon" aria-hidden="true" /></button>}</div>}
      </div>
    </section>
    {extras?.[tab]}
  </main>;
}
