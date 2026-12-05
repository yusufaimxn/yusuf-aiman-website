import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Languages } from "lucide-react";
import { ArticleToc } from "@/components/blog/ArticleToc";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { HtmlLang } from "@/components/blog/HtmlLang";
import { NewsletterForm } from "@/components/blog/NewsletterForm";
import { NewsletterPopup } from "@/components/blog/NewsletterPopup";
import { PostCard } from "@/components/blog/PostCard";
import { ReadTracker } from "@/components/blog/ReadTracker";
import { EmbedEnhancer } from "@/components/blog/EmbedEnhancer";
import { StructuredData } from "@/components/seo/StructuredData";
import {
  blogPath, blogUtm, fmtDate, ogImageUrl, getAllPosts, getCatalog, getPost, getPosts, postPath, postUrl, productCardHtml, relatedPosts, renderArticle, T, translationOf, type Lang,
} from "@/lib/blog";
import { createBreadcrumbSchema, createPageMetadata, hubUrl, siteUrl } from "@/lib/seo";

/*
 * Everything the blog routes render, for both languages. The route files under src/app/blog and
 * src/app/ms/blog only pass their language in.
 */

const abs = (path: string) => `${siteUrl}${path}`;
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : text);

/** Metadata with this page's language: Open Graph locale and hreflang links to the other language when there is one. */
function withLanguages(meta: Metadata, lang: Lang, path: string, languages: Partial<Record<Lang, string>>): Metadata {
  const list = { [lang]: path, ...languages } as Record<string, string>;
  const hasBoth = Boolean(list.en && list.ms);
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      canonical: abs(path),
      ...(hasBoth ? { languages: { en: abs(list.en), ms: abs(list.ms), "x-default": abs(list.en) } } : {}),
    },
    openGraph: { ...meta.openGraph, locale: T[lang].ogLocale, ...(hasBoth ? { alternateLocale: [T[lang === "en" ? "ms" : "en"].ogLocale] } : {}) },
  };
}

/* ---------------------------------------------------------------------------
 * Index
 * ------------------------------------------------------------------------- */

const INDEX_META = {
  en: { title: "Blog: Guides on Websites, Apps and Business Software | Yusuf Aiman", description: "Practical guides from Yusuf Aiman on building websites, mobile apps and business systems in Malaysia: costs, tools, how-tos and lessons from real projects." },
  ms: { title: "Blog: Panduan Laman Web, Aplikasi dan Perisian Perniagaan | Yusuf Aiman", description: "Panduan praktikal daripada Yusuf Aiman tentang membina laman web, aplikasi mudah alih dan sistem perniagaan di Malaysia: kos, alatan dan pengalaman projek sebenar." },
};

export function indexMetadata(lang: Lang): Metadata {
  const path = blogPath(lang);
  const meta = createPageMetadata({ ...INDEX_META[lang], path, keywords: lang === "ms" ? ["blog", "panduan laman web", "kos laman web Malaysia", "aplikasi mudah alih", "tutorial"] : ["blog", "web development guides", "mobile app development", "website cost Malaysia", "software tutorials"] });
  const withLang = withLanguages(meta, lang, path, { en: "/blog", ms: "/ms/blog" });
  return { ...withLang, alternates: { ...withLang.alternates, types: { "application/rss+xml": abs(`${path}/rss.xml`) } } };
}

export async function IndexPage({ lang }: { lang: Lang }) {
  const t = T[lang];
  const posts = await getPosts(lang);
  return <>
    {lang !== "en" && <HtmlLang lang={lang} />}
    <StructuredData data={[
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": `${abs(blogPath(lang))}#blog`,
        name: lang === "ms" ? "Blog Yusuf Aiman (Bahasa Melayu)" : "Yusuf Aiman Blog",
        url: abs(blogPath(lang)),
        inLanguage: lang,
        author: { "@id": `${siteUrl}/#person` },
        publisher: { "@id": `${siteUrl}/#person` },
        blogPost: posts.slice(0, 20).map((post) => ({ "@type": "BlogPosting", headline: post.title, url: postUrl(post.slug, lang), datePublished: post.publishedAt, ...(post.coverUrl ? { image: post.coverUrl } : {}) })),
      },
      createBreadcrumbSchema([{ name: t.home, path: "/" }, { name: t.blog, path: blogPath(lang) }]),
    ]} />
    <BlogIndex lang={lang} posts={posts} allPosts={posts} title={t.indexTitle} intro={t.indexIntro} />
  </>;
}

/* ---------------------------------------------------------------------------
 * Category
 * ------------------------------------------------------------------------- */

export async function categoryParams(lang: Lang) {
  return [...new Set((await getPosts(lang)).map((post) => post.categorySlug))].map((slug) => ({ slug }));
}

async function loadCategory(lang: Lang, slug: string) {
  const all = await getPosts(lang);
  const posts = all.filter((post) => post.categorySlug === slug);
  return { all, posts, name: posts[0]?.category };
}

export async function categoryMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const { posts, name } = await loadCategory(lang, slug);
  const path = `${blogPath(lang)}/category/${slug}`;
  if (!name) return createPageMetadata({ title: "Topic not found | Yusuf Aiman", description: "This blog topic has no articles.", path, noIndex: true });
  const titles = posts.slice(0, 3).map((p) => p.title).join("; ");
  const description = lang === "ms"
    ? `${posts.length} artikel tentang ${name.toLowerCase()} oleh Yusuf Aiman: ${titles}.`
    : `${posts.length} article${posts.length === 1 ? "" : "s"} on ${name.toLowerCase()} by Yusuf Aiman: ${titles}.`;
  const meta = createPageMetadata({
    title: lang === "ms" ? `${name}: Artikel dan Panduan | Yusuf Aiman` : `${name}: Articles and Guides | Yusuf Aiman`,
    description: clip(description, 160),
    path,
    keywords: [name, ...new Set(posts.flatMap((p) => p.tags))].slice(0, 12),
  });
  return withLanguages(meta, lang, path, {});
}

export async function CategoryPage({ lang, slug }: { lang: Lang; slug: string }) {
  const t = T[lang];
  const { all, posts, name } = await loadCategory(lang, slug);
  if (!name) notFound();
  return <>
    {lang !== "en" && <HtmlLang lang={lang} />}
    <StructuredData data={createBreadcrumbSchema([{ name: t.home, path: "/" }, { name: t.blog, path: blogPath(lang) }, { name, path: `${blogPath(lang)}/category/${slug}` }])} />
    <BlogIndex lang={lang} posts={posts} allPosts={all} title={`${name}.`} intro={t.categoryIntro(name)} activeCategory={slug} />
  </>;
}

/* ---------------------------------------------------------------------------
 * Article
 * ------------------------------------------------------------------------- */

export async function articleParams(lang: Lang) {
  return (await getPosts(lang)).map((post) => ({ slug: post.slug }));
}

export async function articleMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const post = await getPost(slug, lang);
  const path = postPath(slug, lang);
  if (!post) return createPageMetadata({ title: lang === "ms" ? "Artikel tidak dijumpai | Yusuf Aiman" : "Article not found | Yusuf Aiman", description: lang === "ms" ? "Artikel ini tidak dijumpai." : "This article could not be found.", path, noIndex: true });
  const other = translationOf(post, await getAllPosts());
  const title = post.seoTitle || post.title;
  const description = clip(post.seoDescription || post.excerpt || post.title, 160);
  const meta = createPageMetadata({
    title,
    description,
    path,
    type: "article",
    noIndex: post.noindex,
    keywords: [...(post.focusKeyword ? [post.focusKeyword] : []), post.category, ...post.tags],
    // The generated card (title, topic, author) shares better than a bare cover, which may be any size.
    image: { url: ogImageUrl(post), width: 1200, height: 630, alt: post.title },
  });
  const withLang = withLanguages(meta, lang, path, other && !other.noindex ? { [other.lang]: postPath(other.slug, other.lang) } : {});
  return {
    ...withLang,
    authors: [{ name: "Yusuf Aiman", url: `${siteUrl}/about` }],
    openGraph: { ...withLang.openGraph, type: "article", publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: [`${siteUrl}/about`], section: post.category, tags: post.tags },
  };
}

export async function ArticlePage({ lang, slug }: { lang: Lang; slug: string }) {
  const t = T[lang];
  const [post, all, catalog] = await Promise.all([getPost(slug, lang), getAllPosts(), getCatalog()]);
  if (!post) notFound();

  const posts = all.filter((p) => p.lang === lang);
  const other = translationOf(post, all);
  const { html, headings, faq, inlineProducts } = renderArticle(post.content, catalog, post.slug, lang);
  // The closing section skips anything already shown as a card in the text.
  const endProducts = post.products.filter((p) => !inlineProducts.includes(`${p.type}:${p.slug}`)).map((p) => catalog.get(`${p.type}:${p.slug}`)).filter((item) => item !== undefined);
  const related = relatedPosts(posts, post);
  const url = postUrl(post.slug, lang);
  const base = blogPath(lang);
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
      image: [...(post.coverUrl ? [post.coverUrl] : []), ogImageUrl(post)],
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { "@id": `${siteUrl}/#person`, "@type": "Person", name: "Yusuf Aiman", url: `${siteUrl}/about` },
      publisher: { "@id": `${siteUrl}/#person` },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      isPartOf: { "@id": `${abs(base)}#blog` },
      articleSection: post.category,
      keywords: [post.focusKeyword, ...post.tags].filter(Boolean).join(", "),
      wordCount: post.wordCount || undefined,
      inLanguage: lang,
      // schema.org links between editions: the English original lists its translation, the Malay one points back.
      ...(other ? { [lang === "en" ? "workTranslation" : "translationOfWork"]: { "@id": `${postUrl(other.slug, other.lang)}#article` } } : {}),
    },
    createBreadcrumbSchema([{ name: t.home, path: "/" }, { name: t.blog, path: base }, { name: post.category, path: `${base}/category/${post.categorySlug}` }, { name: post.title, path: postPath(post.slug, lang) }]),
  ];
  if (faq.length >= 2) schema.push({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: faq.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  });

  return <>
    {lang !== "en" && <HtmlLang lang={lang} />}
    <StructuredData data={schema} />
    <main className="blog-article-page" lang={lang}>
      <article className="container blog-article">
        <header className="blog-head">
          <nav className="blog-crumbs" aria-label="Breadcrumb">
            <Link href={base}><ArrowLeft size={14} aria-hidden="true" /> {t.blog}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`${base}/category/${post.categorySlug}`}>{post.category}</Link>
          </nav>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="blog-lede">{post.excerpt}</p>}
          <div className="blog-byline">
            <Image src="/logo.png" alt="" width={40} height={40} />
            <span>
              <Link href="/about" rel="author"><strong>Yusuf Aiman</strong></Link>
              <small>
                <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt, lang)}</time>
                {updated && <> · {t.updated} <time dateTime={post.updatedAt}>{fmtDate(post.updatedAt, lang)}</time></>}
                {" · "}{post.readingMinutes} {t.minRead}
              </small>
            </span>
          </div>
          {other && <Link className="blog-translation" href={postPath(other.slug, other.lang)} hrefLang={other.lang} lang={other.lang}>
            <Languages size={15} aria-hidden="true" /> {t.switchTo}
          </Link>}
        </header>

        {post.coverUrl && <figure className="blog-cover">
          {/* eslint-disable-next-line @next/next/no-img-element -- covers come from Supabase Storage at any size */}
          <img src={post.coverUrl} alt={post.coverAlt || post.title} fetchPriority="high" decoding="async" />
        </figure>}

        <div className={`blog-layout${headings.length >= 3 ? " has-toc" : ""}`}>
          {headings.length >= 3 && <aside className="blog-aside"><ArticleToc headings={headings} title={t.onThisPage} /></aside>}
          <div className="blog-main">
            {headings.length >= 3 && <details className="blog-toc-mobile">
              <summary>{t.onThisPage} <small>{headings.filter((h) => h.level === 2).length} {t.sections}</small></summary>
              <ol>{headings.filter((h) => h.level === 2).map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
            </details>}

            <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />
            <ReadTracker slug={post.slug} title={post.title} />
            {html.includes("blog-embed") && <EmbedEnhancer />}

            {endProducts.length > 0 && <section className="blog-get" aria-labelledby="blog-get-title">
              <span className="eyebrow">{inlineProducts.length ? t.readyEyebrow : t.recommended}</span>
              <h2 id="blog-get-title">{endProducts.length === 1 ? t.nextStep : t.furtherStep}</h2>
              <div className="blog-get-list" dangerouslySetInnerHTML={{ __html: endProducts.map((item) => productCardHtml(item, post.slug, "end", lang)).join("") }} />
            </section>}

            <NewsletterForm lang={lang} />
            <NewsletterPopup lang={lang} trigger="article" />

            <footer className="blog-foot">
              {post.tags.length > 0 && <ul className="blog-tags" aria-label={t.tags}>{post.tags.map((tag) => <li key={tag}>#{tag}</li>)}</ul>}
              <div className="blog-share">
                <span>{t.share}</span>
                {share.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}
              </div>
              <div className="blog-author">
                <Image src="/logo.png" alt="" width={56} height={56} />
                <div>
                  <strong>{t.writtenBy}</strong>
                  <p>{t.authorBio}</p>
                  <div className="blog-author-links">
                    <Link className="button button-primary" href="/contact">{t.workWithMe} <ArrowUpRight size={15} aria-hidden="true" /></Link>
                    <a className="button button-secondary" href={blogUtm(hubUrl, post.slug, lang)}>{t.browseHub}</a>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </article>

      {related.length > 0 && <section className="container blog-related" aria-labelledby="blog-related-title">
        <div className="blog-related-head"><span className="eyebrow">{t.keepReading}</span><h2 id="blog-related-title">{t.moreArticles}</h2></div>
        <div className="blog-grid">{related.map((p) => <PostCard key={p.slug} post={p} />)}</div>
      </section>}
    </main>
  </>;
}

/* ---------------------------------------------------------------------------
 * RSS
 * ------------------------------------------------------------------------- */

const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function rssResponse(lang: Lang) {
  const posts = (await getPosts(lang)).filter((post) => !post.noindex).slice(0, 50);
  const base = abs(blogPath(lang));
  const items = posts.map((post) => `
    <item>
      <title>${esc(post.title)}</title>
      <link>${postUrl(post.slug, lang)}</link>
      <guid isPermaLink="true">${postUrl(post.slug, lang)}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <category>${esc(post.category)}</category>
      <description>${esc(post.excerpt)}</description>${post.coverUrl ? `
      <enclosure url="${esc(post.coverUrl)}" type="image/${/\.png($|\?)/i.test(post.coverUrl) ? "png" : /\.webp($|\?)/i.test(post.coverUrl) ? "webp" : "jpeg"}" length="0" />` : ""}
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${lang === "ms" ? "Blog Yusuf Aiman (Bahasa Melayu)" : "Yusuf Aiman Blog"}</title>
    <link>${base}</link>
    <description>${lang === "ms" ? "Panduan tentang laman web, aplikasi dan perisian perniagaan." : "Guides on websites, apps and business software."}</description>
    <language>${lang}</language>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />${posts[0] ? `
    <lastBuildDate>${new Date(posts[0].publishedAt).toUTCString()}</lastBuildDate>` : ""}${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
