import { WorkPage } from "@/components/work/WorkPage";
import { pageMetadata } from "@/lib/page-seo";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/achievements", {
  title: "Achievements & Leadership | Yusuf Aiman",
  description: "Explore Yusuf Aiman's academic achievements, entrepreneurial milestones, leadership experience, and community involvement.",
});

export default function Page() {
  return <WorkPage tab="achievements" />;
}
