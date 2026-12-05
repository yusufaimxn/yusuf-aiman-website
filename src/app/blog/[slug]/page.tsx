import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ArticleToc } from "@/components/blog/ArticleToc";
import { PostCard } from "@/components/blog/PostCard";
import { StructuredData } from "@/components/seo/StructuredData";
import { fmtDate, getCatalog, getPost, getPosts, postUrl, productCardHtml, relatedPosts, renderArticle } from "@/lib/blog";
import { createBreadcrumbSchema, createPageMetadata, hubUrl, siteUrl } from "@/lib/seo";

// One article. Content is Markdown from the admin; product cards link to the hub with UTM tags and are tracked
// as buy_click (see components/analytics/Tracker.tsx).
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : text);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return createPageMetadata({ title: "Article not found | Yusuf Aiman", description: "This article could not be found.", path: `/blog/${slug}`, noIndex: true });
  const title = post.seoTitle || post.title;
  const description = clip(post.seoDescription || post.excerpt || post.title, 160);
  const meta = createPageMetadata({
    title,
    description,
    path: `/blog/${post.slug}`,
    type: "article",
    noIndex: post.noindex,
    keywords: [...(post.focusKeyword ? [post.focusKeyword] : []), post.category, ...post.tags],
    image: post.coverUrl ? { url: post.coverUrl, alt: post.coverAlt || post.title } : undefined,
  });
  return {
    ...meta,
    authors: [{ name: "Yusuf Aiman", url: `${siteUrl}/about` }],
    openGraph: { ...meta.openGraph, type: "article", publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: [`${siteUrl}/about`], section: post.category, tags: post.tags },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, posts, catalog] = await Promise.all([getPost(slug), getPosts(), getCatalog()]);
  if (!post) notFound();

  const { html, headings, faq, inlineProducts } = renderArticle(post.content, catalog, post.slug);
  // The closing section skips anything already shown as a card in the text.
  const endProducts = post.products.filter((p) => !inlineProducts.includes(`${p.type}:${p.slug}`)).map((p) => catalog.get(`${p.type}:${p.slug}`)).filter((item) => item !== undefined);
  const related = relatedPosts(posts, post);
  const url = postUrl(post.slug);
  const updated = new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 864e5;
  const share = [
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`],
    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`],
    ["X", `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`],
  ];

  const schema: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: post.title,
      description: post.seoDescription || post.excerpt,
      ...(post.coverUrl ? { image: [post.coverUrl] } : {}),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { "@id": `${siteUrl}/#person`, "@type": "Person", name: "Yusuf Aiman", url: `${siteUrl}/about` },
      publisher: { "@id": `${siteUrl}/#person` },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      isPartOf: { "@id": `${siteUrl}/blog#blog` },
      articleSection: post.category,
      keywords: [post.focusKeyword, ...post.tags].filter(Boolean).join(", "),
      wordCount: post.wordCount || undefined,
      inLanguage: "en",
    },
    createBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.category, path: `/blog/category/${post.categorySlug}` }, { name: post.title, path: `/blog/${post.slug}` }]),
  ];
  if (faq.length >= 2) schema.push({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  });

  return <>
    <StructuredData data={schema} />
    <main className="blog-article-page">
      <article className="container blog-article">
        <header className="blog-head">
          <nav className="blog-crumbs" aria-label="Breadcrumb">
            <Link href="/blog"><ArrowLeft size={14} aria-hidden="true" /> Blog</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/blog/category/${post.categorySlug}`}>{post.category}</Link>
          </nav>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="blog-lede">{post.excerpt}</p>}
          <div className="blog-byline">
            <Image src="/logo.png" alt="" width={40} height={40} />
            <span>
              <Link href="/about" rel="author"><strong>Yusuf Aiman</strong></Link>
              <small>
                <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt)}</time>
                {updated && <> · Updated <time dateTime={post.updatedAt}>{fmtDate(post.updatedAt)}</time></>}
                {" · "}{post.readingMinutes} min read
              </small>
            </span>
          </div>
        </header>

        {post.coverUrl && <figure className="blog-cover">
          {/* eslint-disable-next-line @next/next/no-img-element -- covers come from Supabase Storage at any size */}
          <img src={post.coverUrl} alt={post.coverAlt || post.title} fetchPriority="high" decoding="async" />
        </figure>}

        <div className={`blog-layout${headings.length >= 3 ? " has-toc" : ""}`}>
          {headings.length >= 3 && <aside className="blog-aside"><ArticleToc headings={headings} /></aside>}
          <div className="blog-main">
            {headings.length >= 3 && <details className="blog-toc-mobile">
              <summary>On this page <small>{headings.filter((h) => h.level === 2).length} sections</small></summary>
              <ol>{headings.filter((h) => h.level === 2).map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
            </details>}

            <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />

            {endProducts.length > 0 && <section className="blog-get" aria-labelledby="blog-get-title">
              <span className="eyebrow">{inlineProducts.length ? "Ready when you are" : "Recommended"}</span>
              <h2 id="blog-get-title">{endProducts.length === 1 ? "Take the next step." : "Take it further."}</h2>
              <div className="blog-get-list" dangerouslySetInnerHTML={{ __html: endProducts.map((item) => productCardHtml(item, post.slug, "end")).join("") }} />
            </section>}

            <footer className="blog-foot">
              {post.tags.length > 0 && <ul className="blog-tags" aria-label="Tags">{post.tags.map((tag) => <li key={tag}>#{tag}</li>)}</ul>}
              <div className="blog-share">
                <span>Share</span>
                {share.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}
              </div>
              <div className="blog-author">
                <Image src="/logo.png" alt="" width={56} height={56} />
                <div>
                  <strong>Written by Yusuf Aiman</strong>
                  <p>Full-stack developer and founder of Omni Systems Technology in Cyberjaya. I build websites, apps and business systems, and write about what I learn along the way.</p>
                  <div className="blog-author-links">
                    <Link className="button button-primary" href="/contact">Work with me <ArrowUpRight size={15} aria-hidden="true" /></Link>
                    <a className="button button-secondary" href={`${hubUrl}?utm_source=yusufaiman.me&utm_medium=blog&utm_campaign=${post.slug}`}>Browse the hub</a>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </article>

      {related.length > 0 && <section className="container blog-related" aria-labelledby="blog-related-title">
        <div className="blog-related-head"><span className="eyebrow">Keep reading</span><h2 id="blog-related-title">More articles.</h2></div>
        <div className="blog-grid">{related.map((p) => <PostCard key={p.slug} post={p} />)}</div>
      </section>}
    </main>
  </>;
}
