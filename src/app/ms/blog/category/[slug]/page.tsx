import type { Metadata } from "next";
import { CategoryPage, categoryMetadata, categoryParams } from "@/components/blog/pages";

export const revalidate = 60;
export const generateStaticParams = () => categoryParams("ms");

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return categoryMetadata("ms", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <CategoryPage lang="ms" slug={(await params).slug} />;
}
