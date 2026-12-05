import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NewsletterForm } from "@/components/blog/NewsletterForm";
import { NewsletterPopup } from "@/components/blog/NewsletterPopup";
import { PostCard } from "@/components/blog/PostCard";
import { blogPath, T, type Lang, type PostSummary } from "@/lib/blog";
import { hubUrl } from "@/lib/seo";

/** /blog, /ms/blog and their category pages: hero, language and topic chips, the featured post, then the rest. */
export function BlogIndex({ lang, posts, allPosts, title, intro, activeCategory }: { lang: Lang; posts: PostSummary[]; allPosts: PostSummary[]; title: string; intro: string; activeCategory?: string }) {
  const t = T[lang];
  const base = blogPath(lang);
  const other: Lang = lang === "en" ? "ms" : "en";
  const categories = [...new Map(allPosts.map((p) => [p.categorySlug, { slug: p.categorySlug, name: p.category, count: allPosts.filter((x) => x.categorySlug === p.categorySlug).length }])).values()]
    .sort((a, b) => b.count - a.count);
  const featured = !activeCategory ? posts.find((p) => p.featured) ?? posts[0] : undefined;
  const rest = posts.filter((p) => p !== featured);

  return (
    <main className="storefront-home blog-index" lang={lang}>
      <section className="sf-hero blog-hero"><div className="container sf-hero-inner">
        <div>
          <span className="eyebrow">{activeCategory ? `${t.blog} · ${t.category}` : t.blog}</span>
          <h1>{title}</h1>
          <p>{intro}</p>
          <nav className="blog-langs" aria-label="Language">
            <Link href={base} aria-current="page" className="active" hrefLang={lang}>{t.languageName}</Link>
            <Link href={blogPath(other)} hrefLang={other} lang={other}>{T[other].languageName}</Link>
          </nav>
        </div>
        <ul className="sf-stats" aria-label="At a glance">
          <li><strong>{String(allPosts.length).padStart(2, "0")}</strong><span>{t.articles}</span></li>
          <li><strong>{String(categories.length).padStart(2, "0")}</strong><span>{t.topics}</span></li>
        </ul>
      </div></section>

      {categories.length > 1 && <nav className="container blog-cats" aria-label={t.topics}>
        <Link href={base} className={!activeCategory ? "active" : ""} aria-current={!activeCategory ? "page" : undefined}>{t.all} <small>{allPosts.length}</small></Link>
        {categories.map((c) => <Link key={c.slug} href={`${base}/category/${c.slug}`} className={activeCategory === c.slug ? "active" : ""} aria-current={activeCategory === c.slug ? "page" : undefined}>{c.name} <small>{c.count}</small></Link>)}
      </nav>}

      <div className="container blog-list">
        {posts.length === 0 && <div className="blog-empty">
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyText}</p>
          <a className="button button-primary" href={hubUrl}>{t.visitHub} <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>}
        {featured && <PostCard post={featured} large priority />}
        {rest.length > 0 && <div className="blog-grid">{rest.map((post, i) => <PostCard key={post.slug} post={post} priority={!featured && i < 3} />)}</div>}
      </div>

      {posts.length > 0 && <div className="container"><NewsletterForm lang={lang} variant="index" /></div>}
      {posts.length > 0 && <NewsletterPopup lang={lang} trigger="index" />}

      <section className="container blog-hub-cta">
        <div>
          <span className="eyebrow">{t.hubEyebrow}</span>
          <h2>{t.hubTitle}</h2>
          <p>{t.hubText}</p>
        </div>
        <a className="button button-primary" href={`${hubUrl}?utm_source=yusufaiman.me&utm_medium=blog&utm_campaign=blog-index-${lang}`}>{t.browseHub} <ArrowUpRight size={15} aria-hidden="true" /></a>
      </section>
    </main>
  );
}
