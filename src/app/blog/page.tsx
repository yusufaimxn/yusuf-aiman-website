import { BlogIndex } from "@/components/blog/BlogIndex";
import { StructuredData } from "@/components/seo/StructuredData";
import { getPosts, postUrl } from "@/lib/blog";
import { createBreadcrumbSchema, createPageMetadata, siteUrl } from "@/lib/seo";

export const revalidate = 60;

export const metadata = {
  ...createPageMetadata({
    title: "Blog: Guides on Websites, Apps and Business Software | Yusuf Aiman",
    description: "Practical guides from Yusuf Aiman on building websites, mobile apps and business systems in Malaysia: costs, tools, how-tos and lessons from real projects.",
    path: "/blog",
    keywords: ["blog", "web development guides", "mobile app development", "website cost Malaysia", "software tutorials"],
  }),
  alternates: { canonical: `${siteUrl}/blog`, types: { "application/rss+xml": `${siteUrl}/blog/rss.xml` } },
};

export default async function Page() {
  const posts = await getPosts();
  return <>
    <StructuredData data={[
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": `${siteUrl}/blog#blog`,
        name: "Yusuf Aiman Blog",
        url: `${siteUrl}/blog`,
        inLanguage: "en",
        author: { "@id": `${siteUrl}/#person` },
        publisher: { "@id": `${siteUrl}/#person` },
        blogPost: posts.slice(0, 20).map((post) => ({ "@type": "BlogPosting", headline: post.title, url: postUrl(post.slug), datePublished: post.publishedAt, ...(post.coverUrl ? { image: post.coverUrl } : {}) })),
      },
      createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]),
    ]} />
    <BlogIndex posts={posts} allPosts={posts} title="Guides & notes." intro="Plain-English guides on websites, apps and business software: what things cost, how to build them and what I learned shipping real projects." />
  </>;
}
