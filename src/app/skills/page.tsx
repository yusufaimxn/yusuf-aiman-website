import { WorkPage } from "@/components/work/WorkPage";
import { pageMetadata } from "@/lib/page-seo";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/skills", {
  title: "Technical Skills & Technologies | Yusuf Aiman",
  description: "Discover Yusuf Aiman's technical skills in Next.js, React, TypeScript, Flutter, Supabase, Laravel, and modern software development.",
});

export default function Page() {
  return <WorkPage tab="skills" />;
}
