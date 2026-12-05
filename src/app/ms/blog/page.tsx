import { IndexPage, indexMetadata } from "@/components/blog/pages";

export const revalidate = 60;
export const metadata = indexMetadata("ms");

export default function Page() {
  return <IndexPage lang="ms" />;
}
