import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { StructuredData } from "@/components/seo/StructuredData";
import { getPosts } from "@/lib/blog";
import { createBreadcrumbSchema, createPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateStaticParams() {
  return [...new Set((await getPosts()).map((post) => post.categorySlug))].map((slug) => ({ slug }));
}

async function load(slug: string) {
  const all = await getPosts();
  const posts = all.filter((post) => post.categorySlug === slug);
  return { all, posts, name: posts[0]?.category };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { posts, name } = await load(slug);
  if (!name) return createPageMetadata({ title: "Topic not found | Yusuf Aiman", description: "This blog topic has no articles.", path: `/blog/category/${slug}`, noIndex: true });
  return createPageMetadata({
    title: `${name}: Articles and Guides | Yusuf Aiman`,
    description: `${posts.length} article${posts.length === 1 ? "" : "s"} on ${name.toLowerCase()} by Yusuf Aiman: ${posts.slice(0, 3).map((p) => p.title).join("; ")}.`.slice(0, 160),
    path: `/blog/category/${slug}`,
    keywords: [name, ...new Set(posts.flatMap((p) => p.tags))].slice(0, 12),
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { all, posts, name } = await load(slug);
  if (!name) notFound();
  return <>
    <StructuredData data={createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name, path: `/blog/category/${slug}` }])} />
    <BlogIndex posts={posts} allPosts={all} title={`${name}.`} intro={`Every article on ${name.toLowerCase()}, newest first.`} activeCategory={slug} />
  </>;
}
