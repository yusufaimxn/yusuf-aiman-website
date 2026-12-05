import { getPosts, postUrl } from "@/lib/blog";
import { siteUrl } from "@/lib/seo";

// RSS feed of the latest articles, for readers and for tools that auto-share new posts.
export const revalidate = 300;

const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET() {
  const posts = (await getPosts()).filter((post) => !post.noindex).slice(0, 50);
  const items = posts.map((post) => `
    <item>
      <title>${esc(post.title)}</title>
      <link>${postUrl(post.slug)}</link>
      <guid isPermaLink="true">${postUrl(post.slug)}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <category>${esc(post.category)}</category>
      <description>${esc(post.excerpt)}</description>${post.coverUrl ? `
      <enclosure url="${esc(post.coverUrl)}" type="image/${/\.png($|\?)/i.test(post.coverUrl) ? "png" : /\.webp($|\?)/i.test(post.coverUrl) ? "webp" : "jpeg"}" length="0" />` : ""}
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Yusuf Aiman Blog</title>
    <link>${siteUrl}/blog</link>
    <description>Guides on websites, apps and business software.</description>
    <language>en</language>
    <atom:link href="${siteUrl}/blog/rss.xml" rel="self" type="application/rss+xml" />${posts[0] ? `
    <lastBuildDate>${new Date(posts[0].publishedAt).toUTCString()}</lastBuildDate>` : ""}${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
