import type { Metadata } from "next";
import { CategoryPage, categoryMetadata, categoryParams } from "@/components/blog/pages";

export const revalidate = 60;
export const generateStaticParams = () => categoryParams("en");

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return categoryMetadata("en", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <CategoryPage lang="en" slug={(await params).slug} />;
}
