import { IndexPage, indexMetadata } from "@/components/blog/pages";

export const revalidate = 60;
export const metadata = indexMetadata("en");

export default function Page() {
  return <IndexPage lang="en" />;
}
