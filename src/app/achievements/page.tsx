import { WorkPage } from "@/components/work/WorkPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Achievements & Leadership | Yusuf Aiman",
  description: "Explore Yusuf Aiman's academic achievements, entrepreneurial milestones, leadership experience, and community involvement.",
  path: "/achievements",
});

export default function Page() {
  return <WorkPage tab="achievements" />;
}
