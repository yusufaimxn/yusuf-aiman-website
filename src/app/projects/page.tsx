import { WorkPage } from "@/components/work/WorkPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Software Development Projects | Yusuf Aiman",
  description: "Explore software projects by Yusuf Aiman, including full-stack web applications, mobile apps, business systems, and digital platforms.",
  path: "/projects",
});

export default function Page() {
  return <WorkPage tab="projects" />;
}
