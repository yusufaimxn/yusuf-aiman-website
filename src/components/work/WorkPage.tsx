import { WorkCatalog, type WorkTab } from "@/components/work/WorkCatalog";
import { getAchievements, getExperiences, getProjects, getPublicSkills } from "@/lib/content";

// Server side of the Work catalogue: /projects, /experience, /skills and /achievements all render this,
// each opening on its own tab. The data is live from Supabase (see lib/content.ts).
export async function WorkPage({ tab }: { tab: WorkTab }) {
  const [projects, experiences, skills, achievements] = await Promise.all([getProjects(), getExperiences(), getPublicSkills(), getAchievements()]);
  return <WorkCatalog projects={projects} experiences={experiences} skills={skills} achievements={achievements} initialTab={tab} />;
}
