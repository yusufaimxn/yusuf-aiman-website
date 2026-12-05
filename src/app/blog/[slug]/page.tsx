import type { Metadata } from "next";
import { ArticlePage, articleMetadata, articleParams } from "@/components/blog/pages";

// One article (see components/blog/pages.tsx).
export const revalidate = 60;
export const generateStaticParams = () => articleParams("en");

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return articleMetadata("en", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ArticlePage lang="en" slug={(await params).slug} />;
}
