import { WorkPage } from "@/components/work/WorkPage";
import { pageMetadata } from "@/lib/page-seo";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/experience", {
  title: "Experience | Yusuf Aiman — Software Developer",
  description: "Explore Yusuf Aiman's professional experience in software development, digital marketing, entrepreneurship, and organisational leadership.",
});

export default function Page() {
  return <WorkPage tab="experience" />;
}
