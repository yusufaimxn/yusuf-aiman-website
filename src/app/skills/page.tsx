import { WorkPage } from "@/components/work/WorkPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Technical Skills & Technologies | Yusuf Aiman",
  description: "Discover Yusuf Aiman's technical skills in Next.js, React, TypeScript, Flutter, Supabase, Laravel, and modern software development.",
  path: "/skills",
});

export default function Page() {
  return <WorkPage tab="skills" />;
}
