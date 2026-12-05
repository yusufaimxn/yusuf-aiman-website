import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { fmtDate, type PostSummary } from "@/lib/blog";

/** A post in a list. `large` is the featured layout (image beside the text). */
export function PostCard({ post, large = false, priority = false }: { post: PostSummary; large?: boolean; priority?: boolean }) {
  return (
    <article className={`blog-card${large ? " is-large" : ""}`}>
      <Link href={`/blog/${post.slug}`} className="blog-card-link">
        <span className="blog-card-media">
          {post.coverUrl
            // eslint-disable-next-line @next/next/no-img-element -- covers come from Supabase Storage at any size
            ? <img src={post.coverUrl} alt={post.coverAlt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
            : <span className="blog-card-placeholder" aria-hidden="true">{post.title.slice(0, 1)}</span>}
        </span>
        <span className="blog-card-body">
          <span className="blog-card-meta">{post.category} · {post.readingMinutes} min read</span>
          <h3>{post.title}</h3>
          {post.excerpt && <p>{post.excerpt}</p>}
          <span className="blog-card-foot">
            <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt)}</time>
            <span className="blog-card-more">Read <ArrowUpRight size={14} aria-hidden="true" /></span>
          </span>
        </span>
      </Link>
    </article>
  );
}
