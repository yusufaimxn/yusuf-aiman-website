import { WorkPage } from "@/components/work/WorkPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Experience | Yusuf Aiman — Software Developer",
  description: "Explore Yusuf Aiman's professional experience in software development, digital marketing, entrepreneurship, and organisational leadership.",
  path: "/experience",
});

export default function Page() {
  return <WorkPage tab="experience" />;
}
