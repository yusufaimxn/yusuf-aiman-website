import { cache } from "react";
import {
  achievements as fallbackAchievements,
  projects as fallbackProjects,
  skills as fallbackSkills,
  type Project,
  type ProjectCategory,
  type Skill,
  type SkillCategory,
  type SkillVerificationStatus,
} from "@/data/portfolio";
import { experiences as fallbackExperiences, type Experience } from "@/data/experiences";
import { aboutSections as fallbackAbout, type AboutKind, type AboutSection } from "@/data/about";
import { projectDetails as fallbackDetails, type ProjectDetails } from "@/data/project-details";
import { fallbackResume, type ResumeData, type ResumeEntry, type ResumeInfo } from "@/data/resume";

/*
 * Portfolio content managed in the admin (admin.yusufaiman.me) and stored in Supabase.
 * Server-only: pages fetch here and pass plain data down to client components.
 * If Supabase is not configured or cannot be reached, the in-code data in src/data/portfolio.ts is used,
 * so the site never renders empty.
 */

/** Seconds before Next.js re-fetches; admin edits show up within this time. */
export const CONTENT_REVALIDATE = 60;

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

type ProjectRow = {
  slug: string;
  name: string;
  category: string;
  stage: string;
  description: string;
  summary: string;
  technologies: string[] | null;
  cover_url: string | null;
  live_url: string | null;
  featured: boolean;
};

type SkillRow = {
  slug: string;
  name: string;
  primary_category: string;
  secondary_categories: string[] | null;
  description: string;
  icon: string;
  logo_url: string | null;
  verification: string;
  related_projects: string[] | null;
  keywords: string[] | null;
  featured: boolean;
};

async function selectPublished<Row>(table: string, columns: string, filter = ""): Promise<Row[] | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const url = `${SUPABASE_URL}/rest/v1/${table}?select=${columns}&status=eq.published${filter}&order=sort_order.asc,created_at.asc`;
  try {
    const response = await fetch(url, {
      headers: { apikey: SUPABASE_KEY },
      next: { revalidate: CONTENT_REVALIDATE, tags: ["portfolio", table] },
    });
    if (!response.ok) {
      console.warn(`[content] ${table}: HTTP ${response.status}, using in-code data`);
      return null;
    }
    const rows = (await response.json()) as Row[];
    return Array.isArray(rows) && rows.length > 0 ? rows : null;
  } catch (error) {
    console.warn(`[content] ${table}: ${(error as Error).message}, using in-code data`);
    return null;
  }
}

const projectFromRow = (row: ProjectRow): Project => ({
  slug: row.slug,
  name: row.name,
  category: row.category as ProjectCategory,
  status: row.stage === "Completed" ? "Completed" : "In development",
  description: row.description,
  summary: row.summary,
  technologies: row.technologies ?? [],
  featured: row.featured,
  coverImage: row.cover_url || undefined,
  liveUrl: row.live_url || undefined,
});

const VERIFICATION: SkillVerificationStatus[] = ["confirmed", "project_based", "needs_verification"];

const skillFromRow = (row: SkillRow): Skill => ({
  id: row.slug,
  slug: row.slug,
  name: row.name,
  primaryCategory: row.primary_category as SkillCategory,
  secondaryCategories: (row.secondary_categories ?? []) as SkillCategory[],
  description: row.description,
  // An empty icon means "use the slug", which is how the in-code data names its icons.
  icon: row.icon || row.slug,
  logoUrl: row.logo_url || undefined,
  featured: row.featured,
  verificationStatus: VERIFICATION.includes(row.verification as SkillVerificationStatus) ? (row.verification as SkillVerificationStatus) : "needs_verification",
  relatedProjectIds: row.related_projects ?? [],
  keywords: row.keywords ?? [],
});

/** Published projects in admin order. Deduplicated per request. */
export const getProjects = cache(async (): Promise<Project[]> => {
  const rows = await selectPublished<ProjectRow>(
    "projects",
    "slug,name,category,stage,description,summary,technologies,cover_url,live_url,featured",
  );
  return rows ? rows.map(projectFromRow) : fallbackProjects;
});

const hasDetails = (value: unknown): value is ProjectDetails => Boolean(value) && typeof value === "object" && Object.keys(value as object).length > 0;

/** One project's page details (projects.details), or the in-code fallback while they are empty. */
export const getProjectDetails = cache(async (slug: string): Promise<ProjectDetails> => {
  const rows = /^[a-z0-9-]+$/.test(slug) ? await selectPublished<{ details: unknown }>("projects", "details", `&slug=eq.${slug}`) : null;
  const live = rows?.[0]?.details;
  return hasDetails(live) ? live : (fallbackDetails[slug] ?? {});
});

// ---------------------------------------------------------------------------
// SEO written in the admin: per item (projects, experience, achievements) and per main page (page_seo).
// Empty fields, missing columns or a missing row give empty values, so pages keep the wording in code.
// ---------------------------------------------------------------------------
export type Faq = { q: string; a: string };
export type ItemSeo = { seoTitle: string; seoDescription: string; focusKeyword: string; content: string; faqs: Faq[]; noindex: boolean };
type SeoRow = { seo_title?: string | null; seo_description?: string | null; focus_keyword?: string | null; content?: string | null; faqs?: unknown; noindex?: boolean | null };

const EMPTY_SEO: ItemSeo = { seoTitle: "", seoDescription: "", focusKeyword: "", content: "", faqs: [], noindex: false };
const seoFromRow = (row?: SeoRow | null): ItemSeo => !row ? EMPTY_SEO : ({
  seoTitle: row.seo_title?.trim() || "",
  seoDescription: row.seo_description?.trim() || "",
  focusKeyword: row.focus_keyword?.trim() || "",
  content: row.content?.trim() || "",
  faqs: (Array.isArray(row.faqs) ? row.faqs : [])
    .map((f: { q?: unknown; a?: unknown }) => ({ q: String(f?.q ?? "").trim(), a: String(f?.a ?? "").trim() }))
    .filter((f) => f.q && f.a),
  noindex: Boolean(row.noindex),
});

const SEO_COLUMNS = "seo_title,seo_description,focus_keyword,faqs,noindex";
const SEO_TABLES = { projects: SEO_COLUMNS, experiences: `${SEO_COLUMNS},content`, achievements: `${SEO_COLUMNS},content` } as const;
export type SeoTable = keyof typeof SEO_TABLES;

/** One published item's SEO fields (projects have no content: their page has its own sections). */
export const getItemSeo = cache(async (table: SeoTable, slug: string): Promise<ItemSeo> => {
  if (!/^[a-z0-9-]+$/.test(slug)) return EMPTY_SEO;
  const rows = await selectPublished<SeoRow>(table, SEO_TABLES[table], `&slug=eq.${slug}`);
  return seoFromRow(rows?.[0]);
});

/** A project's SEO fields. */
export const getProjectSeo = (slug: string) => getItemSeo("projects", slug);

/** Slugs of published items hidden from search engines (left out of the sitemap). */
export const getNoindexSlugs = cache(async (table: SeoTable): Promise<Set<string>> => {
  const rows = await selectPublished<{ slug: string }>(table, "slug", "&noindex=eq.true");
  return new Set((rows ?? []).map((row) => row.slug));
});

export const PAGE_PATHS = ["/", "/about", "/projects", "/experience", "/skills", "/achievements", "/resume", "/contact"] as const;
export type PagePath = (typeof PAGE_PATHS)[number];

/** SEO for the main pages (page_seo, edited in the admin's Page SEO screen), keyed by path. */
export const getAllPageSeo = cache(async (): Promise<Map<string, ItemSeo>> => {
  if (!SUPABASE_URL || !SUPABASE_KEY) return new Map();
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/page_seo?select=path,${SEO_COLUMNS},content`, {
      headers: { apikey: SUPABASE_KEY },
      next: { revalidate: CONTENT_REVALIDATE, tags: ["portfolio", "page_seo"] },
    });
    if (!response.ok) return new Map();
    const rows = (await response.json()) as (SeoRow & { path: string })[];
    return new Map(rows.map((row) => [row.path, seoFromRow(row)]));
  } catch {
    return new Map();
  }
});

export const getPageSeo = async (path: PagePath): Promise<ItemSeo> => (await getAllPageSeo()).get(path) ?? EMPTY_SEO;

/** All published skills, including those still marked "needs verification". */
export const getSkills = cache(async (): Promise<Skill[]> => {
  const rows = await selectPublished<SkillRow>(
    "skills",
    "slug,name,primary_category,secondary_categories,description,icon,logo_url,verification,related_projects,keywords,featured",
  );
  return rows ? rows.map(skillFromRow) : fallbackSkills;
});

/** Skills shown publicly: everything except "needs verification". */
export const getPublicSkills = cache(async (): Promise<Skill[]> =>
  (await getSkills()).filter((skill) => skill.verificationStatus !== "needs_verification"),
);

// ---------------------------------------------------------------------------
// Experience and achievements (Work catalogue)
// ---------------------------------------------------------------------------

/** An achievement as the site shows it, whether it came from Supabase or the in-code fallback. */
export type WorkAchievement = {
  slug: string;
  title: string;
  organisation: string;
  category: string;
  year: string;
  description: string;
  coverUrl?: string;
  linkUrl?: string;
  featured: boolean;
};

type ExperienceRow = {
  slug: string; title: string; organisation: string; category: string; period: string; is_current: boolean;
  description: string; skills: string[] | null; logo_url: string | null; link_url: string | null; featured: boolean;
};

type AchievementRow = {
  slug: string; title: string; organisation: string; category: string; year: string; description: string;
  cover_url: string | null; link_url: string | null; featured: boolean;
};

const experienceFromRow = (row: ExperienceRow): Experience => ({
  slug: row.slug,
  title: row.title,
  organisation: row.organisation,
  category: row.category,
  period: row.period,
  isCurrent: row.is_current,
  description: row.description,
  skills: row.skills ?? [],
  logoUrl: row.logo_url || undefined,
  linkUrl: row.link_url || undefined,
  featured: row.featured,
});

const achievementFromRow = (row: AchievementRow): WorkAchievement => ({
  slug: row.slug,
  title: row.title,
  organisation: row.organisation,
  category: row.category,
  year: row.year,
  description: row.description,
  coverUrl: row.cover_url || undefined,
  linkUrl: row.link_url || undefined,
  featured: row.featured,
});

/** Published experience in admin order. */
export const getExperiences = cache(async (): Promise<Experience[]> => {
  const rows = await selectPublished<ExperienceRow>(
    "experiences",
    "slug,title,organisation,category,period,is_current,description,skills,logo_url,link_url,featured",
  );
  return rows ? rows.map(experienceFromRow) : fallbackExperiences;
});

/** Published achievements in admin order. */
export const getAchievements = cache(async (): Promise<WorkAchievement[]> => {
  const rows = await selectPublished<AchievementRow>(
    "achievements",
    "slug,title,organisation,category,year,description,cover_url,link_url,featured",
  );
  return rows
    ? rows.map(achievementFromRow)
    : fallbackAchievements.map((item) => ({
        slug: item.id,
        title: item.title,
        organisation: item.organization,
        category: item.category,
        year: item.year ?? "",
        description: item.description,
        featured: Boolean(item.featured),
      }));
});

// ---------------------------------------------------------------------------
// About page: one row per section (see src/data/about.ts for the kinds).
// ---------------------------------------------------------------------------
type AboutRow = { slug: string; kind: string; eyebrow: string; title: string; body: string; items: unknown };
const ABOUT_KINDS: AboutKind[] = ["hero", "text", "facts", "timeline", "list"];
const text = (value: unknown) => (typeof value === "string" ? value : "");

const aboutFromRow = (row: AboutRow): AboutSection => ({
  slug: row.slug,
  kind: ABOUT_KINDS.includes(row.kind as AboutKind) ? (row.kind as AboutKind) : "text",
  eyebrow: row.eyebrow ?? "",
  title: row.title ?? "",
  body: row.body ?? "",
  items: (Array.isArray(row.items) ? row.items : [])
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => ({ title: text(item.title), meta: text(item.meta), subtitle: text(item.subtitle), text: text(item.text) }))
    .filter((item) => item.title || item.text),
});

/** Published About sections in admin order. */
export const getAboutSections = cache(async (): Promise<AboutSection[]> => {
  const rows = await selectPublished<AboutRow>("about_sections", "slug,kind,eyebrow,title,body,items");
  return rows ? rows.map(aboutFromRow) : fallbackAbout;
});

// ---------------------------------------------------------------------------
// Resume: built in the admin (table `resumes`). /resume shows the featured published one,
// or the first published one. Picked content is resolved against the live tables.
// ---------------------------------------------------------------------------
type ResumeRow = {
  slug: string; title: string; full_name: string; headline: string; location: string; email: string; phone: string;
  website: string | null; linkedin: string | null; github: string | null; summary: string;
  experiences: unknown; projects: unknown; achievements: string[] | null; skills: string[] | null;
  education: unknown; additional: unknown; pdf_url: string | null; featured: boolean; updated_at: string;
};

const entries = (value: unknown): ResumeEntry[] => (Array.isArray(value) ? value : [])
  .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && typeof (item as { slug?: unknown }).slug === "string")
  .map((item) => ({ slug: item.slug as string, bullets: (Array.isArray(item.bullets) ? item.bullets : []).map(text).map((b) => b.trim()).filter(Boolean) }));
const infos = (value: unknown): ResumeInfo[] => (Array.isArray(value) ? value : [])
  .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
  .map((item) => ({ title: text(item.title), meta: text(item.meta), subtitle: text(item.subtitle), text: text(item.text) }))
  .filter((item) => item.title || item.text);

const resumeFromRow = (row: ResumeRow): ResumeData => ({
  slug: row.slug, title: row.title, fullName: row.full_name, headline: row.headline, location: row.location,
  email: row.email, phone: row.phone, website: row.website ?? "", linkedin: row.linkedin ?? "", github: row.github ?? "",
  summary: row.summary, experiences: entries(row.experiences), projects: entries(row.projects),
  achievements: row.achievements ?? [], skills: row.skills ?? [], education: infos(row.education), additional: infos(row.additional),
  pdfUrl: row.pdf_url || undefined, updatedAt: row.updated_at,
});

export type ResolvedResume = Omit<ResumeData, "experiences" | "projects" | "achievements" | "skills"> & {
  experiences: { item: Experience; bullets: string[] }[];
  projects: { item: Project; bullets: string[] }[];
  achievements: WorkAchievement[];
  skillGroups: { category: string; skills: Skill[] }[];
};

/** The resume for /resume, with its picked content looked up. */
export const getResume = cache(async (): Promise<ResolvedResume> => {
  const rows = await selectPublished<ResumeRow>(
    "resumes",
    "slug,title,full_name,headline,location,email,phone,website,linkedin,github,summary,experiences,projects,achievements,skills,education,additional,pdf_url,featured,updated_at",
  );
  const chosen = rows ? (rows.find((row) => row.featured) ?? rows[0]) : null;
  const resume = chosen ? resumeFromRow(chosen) : fallbackResume;
  const [experiences, projects, achievements, skills] = await Promise.all([getExperiences(), getProjects(), getAchievements(), getSkills()]);
  const bySlug = <T extends { slug: string }>(list: T[]) => new Map(list.map((item) => [item.slug, item]));
  const exp = bySlug(experiences), proj = bySlug(projects), ach = bySlug(achievements), skill = bySlug(skills);

  // Skills grouped by their category, groups in the order their first skill was picked.
  const groups = new Map<string, Skill[]>();
  for (const slug of resume.skills) {
    const found = skill.get(slug);
    if (!found) continue;
    groups.set(found.primaryCategory, [...(groups.get(found.primaryCategory) ?? []), found]);
  }

  return {
    ...resume,
    experiences: resume.experiences.flatMap(({ slug, bullets }) => { const item = exp.get(slug); return item ? [{ item, bullets }] : []; }),
    projects: resume.projects.flatMap(({ slug, bullets }) => { const item = proj.get(slug); return item ? [{ item, bullets }] : []; }),
    achievements: resume.achievements.flatMap((slug) => { const item = ach.get(slug); return item ? [item] : []; }),
    skillGroups: [...groups].map(([category, list]) => ({ category, skills: list })),
  };
});
