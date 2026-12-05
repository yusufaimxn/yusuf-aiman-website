import { WorkCatalog, type WorkTab } from "@/components/work/WorkCatalog";
import { PageExtras } from "@/components/seo/PageText";
import { getAchievements, getAllPageSeo, getExperiences, getProjects, getPublicSkills } from "@/lib/content";

// Server side of the Work catalogue: /projects, /experience, /skills and /achievements all render this,
// each opening on its own tab. The data is live from Supabase (see lib/content.ts). Each tab's text and FAQ from
// the admin's Page SEO are rendered here and shown under the catalogue when that tab is open.
const TABS: WorkTab[] = ["projects", "experience", "skills", "achievements"];

export async function WorkPage({ tab }: { tab: WorkTab }) {
  const [projects, experiences, skills, achievements, pageSeo] = await Promise.all([getProjects(), getExperiences(), getPublicSkills(), getAchievements(), getAllPageSeo()]);
  const seoOf = (t: WorkTab) => pageSeo.get(`/${t}`);
  const titles = Object.fromEntries(TABS.map((t) => [t, seoOf(t)?.seoTitle || ""]).filter(([, title]) => title));
  const extras = Object.fromEntries(TABS.map((t) => { const seo = seoOf(t); return [t, seo ? <PageExtras key={t} seo={seo} campaign={t} /> : null]; }));
  return <WorkCatalog projects={projects} experiences={experiences} skills={skills} achievements={achievements} initialTab={tab} titles={titles} extras={extras} />;
}
