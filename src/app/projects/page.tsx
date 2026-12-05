import { WorkPage } from "@/components/work/WorkPage";
import { pageMetadata } from "@/lib/page-seo";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/projects", {
  title: "Software Development Projects | Yusuf Aiman",
  description: "Explore software projects by Yusuf Aiman, including full-stack web applications, mobile apps, business systems, and digital platforms.",
});

export default function Page() {
  return <WorkPage tab="projects" />;
}
