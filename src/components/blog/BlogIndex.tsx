import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PostCard } from "@/components/blog/PostCard";
import type { PostSummary } from "@/lib/blog";
import { hubUrl } from "@/lib/seo";

/** /blog and /blog/category/<slug>: hero, category chips, the featured post, then the rest. */
export function BlogIndex({ posts, allPosts, title, intro, activeCategory }: { posts: PostSummary[]; allPosts: PostSummary[]; title: string; intro: string; activeCategory?: string }) {
  const categories = [...new Map(allPosts.map((p) => [p.categorySlug, { slug: p.categorySlug, name: p.category, count: allPosts.filter((x) => x.categorySlug === p.categorySlug).length }])).values()]
    .sort((a, b) => b.count - a.count);
  const featured = !activeCategory ? posts.find((p) => p.featured) ?? posts[0] : undefined;
  const rest = posts.filter((p) => p !== featured);

  return (
    <main className="storefront-home blog-index">
      <section className="sf-hero blog-hero"><div className="container sf-hero-inner">
        <div>
          <span className="eyebrow">{activeCategory ? "Blog · Category" : "Blog"}</span>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        <ul className="sf-stats" aria-label="At a glance">
          <li><strong>{String(allPosts.length).padStart(2, "0")}</strong><span>Articles</span></li>
          <li><strong>{String(categories.length).padStart(2, "0")}</strong><span>Topics</span></li>
        </ul>
      </div></section>

      {categories.length > 1 && <nav className="container blog-cats" aria-label="Topics">
        <Link href="/blog" className={!activeCategory ? "active" : ""} aria-current={!activeCategory ? "page" : undefined}>All <small>{allPosts.length}</small></Link>
        {categories.map((c) => <Link key={c.slug} href={`/blog/category/${c.slug}`} className={activeCategory === c.slug ? "active" : ""} aria-current={activeCategory === c.slug ? "page" : undefined}>{c.name} <small>{c.count}</small></Link>)}
      </nav>}

      <div className="container blog-list">
        {posts.length === 0 && <div className="blog-empty">
          <h2>First articles are on the way.</h2>
          <p>Guides on building websites, apps and business systems. In the meantime, browse the resources, courses and apps on the hub.</p>
          <a className="button button-primary" href={hubUrl}>Visit the hub <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>}
        {featured && <PostCard post={featured} large priority />}
        {rest.length > 0 && <div className="blog-grid">{rest.map((post, i) => <PostCard key={post.slug} post={post} priority={!featured && i < 3} />)}</div>}
      </div>

      <section className="container blog-hub-cta">
        <div>
          <span className="eyebrow">Hub</span>
          <h2>Ebooks, courses, apps and services.</h2>
          <p>Everything from these articles, ready to use: templates, step-by-step courses and done-for-you builds.</p>
        </div>
        <a className="button button-primary" href={`${hubUrl}?utm_source=yusufaiman.me&utm_medium=blog&utm_campaign=blog-index`}>Browse the hub <ArrowUpRight size={15} aria-hidden="true" /></a>
      </section>
    </main>
  );
}
