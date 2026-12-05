import { cache } from "react";
import { Marked, type Tokens, type TokenizerAndRendererExtension } from "marked";
import { CONTENT_REVALIDATE } from "@/lib/content";
import { hubUrl, siteUrl } from "@/lib/seo";

/*
 * Blog articles, written in the admin (admin.yusufaiman.me/blog) and stored in Supabase blog_posts.
 * Row-level security only returns published posts whose published_at has passed, so scheduled posts
 * appear on their own within CONTENT_REVALIDATE seconds of their time.
 *
 * content is Markdown plus two blocks (see ADMIN-YUSUF-AIMAN/supabase/migrations/20261206000000_blog.sql):
 *   :::product {type="course" slug="x"} :::      a card for a hub item, linked to the hub
 *   :::callout {type="tip"} … :::                 a highlighted note
 */

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  coverAlt: string;
  category: string;
  categorySlug: string;
  tags: string[];
  readingMinutes: number;
  featured: boolean;
  noindex: boolean;
  publishedAt: string;
  updatedAt: string;
};

export type Post = PostSummary & {
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
  focusKeyword: string | null;
  products: { type: ProductType; slug: string }[];
  wordCount: number;
};

export type ProductType = "resource" | "course" | "app" | "service";
export type ProductItem = { type: ProductType; slug: string; title: string; kind: string; text: string; image: string | null; price: string; url: string; cta: string };

type PostRow = {
  id: string; slug: string; title: string; excerpt: string; content?: string; cover_url: string | null; cover_alt: string | null; category: string; tags: string[] | null;
  seo_title?: string | null; seo_description?: string | null; focus_keyword?: string | null; products?: { type: ProductType; slug: string }[] | null;
  reading_minutes: number; word_count?: number; featured: boolean; noindex: boolean; published_at: string; updated_at: string;
};

export const categorySlug = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

async function rest<T>(path: string, tags: string[]): Promise<T[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return [];
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: SUPABASE_KEY },
      next: { revalidate: CONTENT_REVALIDATE, tags: ["blog", ...tags] },
    });
    if (!response.ok) {
      console.warn(`[blog] ${path.split("?")[0]}: HTTP ${response.status}`);
      return [];
    }
    const rows = (await response.json()) as T[];
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    console.warn(`[blog] ${path.split("?")[0]}: ${(error as Error).message}`);
    return [];
  }
}

const summary = (row: PostRow): PostSummary => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  excerpt: row.excerpt,
  coverUrl: row.cover_url,
  coverAlt: row.cover_alt || "",
  category: row.category,
  categorySlug: categorySlug(row.category),
  tags: row.tags ?? [],
  readingMinutes: row.reading_minutes,
  featured: row.featured,
  noindex: row.noindex,
  publishedAt: row.published_at,
  updatedAt: row.updated_at,
});

const LIST_COLUMNS = "id,slug,title,excerpt,cover_url,cover_alt,category,tags,reading_minutes,featured,noindex,published_at,updated_at";

/** Published English articles, newest first. */
export const getPosts = cache(async (): Promise<PostSummary[]> => {
  const rows = await rest<PostRow>(`blog_posts?select=${LIST_COLUMNS}&lang=eq.en&status=eq.published&order=published_at.desc&limit=500`, ["blog_posts"]);
  return rows.map(summary);
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const [row] = await rest<PostRow>(`blog_posts?select=*&lang=eq.en&status=eq.published&slug=eq.${slug}&limit=1`, ["blog_posts", `blog:${slug}`]);
  if (!row) return null;
  return {
    ...summary(row),
    content: row.content ?? "",
    seoTitle: row.seo_title ?? null,
    seoDescription: row.seo_description ?? null,
    focusKeyword: row.focus_keyword ?? null,
    products: Array.isArray(row.products) ? row.products : [],
    wordCount: row.word_count ?? 0,
  };
});

/* ---------------------------------------------------------------------------
 * Hub items an article sells. Same shapes as the admin's catalog (src/admin/blog/catalog.js).
 * ------------------------------------------------------------------------- */

const DIVISION_SLUG: Record<string, string> = { web: "website-development", "web-applications": "web-applications", desktop: "desktop-software", mobile: "mobile-applications" };
const money = (value: unknown, currency = "MYR") => (Number(value) > 0 ? `${currency === "MYR" ? "RM" : `${currency} `}${Number(value).toLocaleString("en-MY", { maximumFractionDigits: 2 })}` : "");
type Row = Record<string, string | number | null>;
const s = (v: unknown) => (typeof v === "string" ? v : "");

function shape(type: ProductType, row: Row): ProductItem {
  const slug = s(row.slug);
  switch (type) {
    case "resource": {
      const price = Number(row.price) > 0 ? money(row.price, s(row.currency) || "MYR") : row.file_url ? "Free" : "Coming soon";
      return { type, slug, title: s(row.title), kind: s(row.type) || "Resource", text: s(row.description), image: s(row.cover_url) || null, price, url: `${hubUrl}/resources/${slug}`, cta: price === "Free" ? "Download free" : "Get it" };
    }
    case "course":
      return { type, slug, title: s(row.title), kind: `${s(row.level)} course`.trim(), text: s(row.description), image: s(row.cover_url) || null, price: money(row.price, s(row.currency) || "MYR") || "Free", url: `${hubUrl}/courses/${slug}`, cta: "View course" };
    case "app":
      return { type, slug, title: s(row.name), kind: s(row.category) || "App", text: s(row.description), image: s(row.logo_url) || null, price: row.availability === "available" ? "Available" : "Coming soon", url: `${hubUrl}/apps/${slug}`, cta: "See the app" };
    case "service":
      return { type, slug, title: s(row.name), kind: "Service", text: s(row.short_description) || s(row.overview), image: s(row.cover_url) || null, price: Number(row.price_from) > 0 ? `From ${money(row.price_from, s(row.currency) || "MYR")}` : "Get a quote", url: `${hubUrl}/services/${DIVISION_SLUG[s(row.division)] || s(row.division) || "website-development"}/${slug}`, cta: "Get a quote" };
  }
}

const TABLES: Record<ProductType, string> = { resource: "products", course: "courses", app: "apps", service: "services" };

/** Every published hub item, keyed "type:slug". */
export const getCatalog = cache(async (): Promise<Map<string, ProductItem>> => {
  const lists = await Promise.all((Object.entries(TABLES) as [ProductType, string][]).map(async ([type, table]) => {
    const rows = await rest<Row>(`${table}?select=*&status=eq.published&order=sort_order.asc`, [table]);
    return rows.map((row) => shape(type, row));
  }));
  return new Map(lists.flat().map((item) => [`${item.type}:${item.slug}`, item]));
});

/** Link to a hub item that tells the hub's analytics which article sent the visitor. */
export const productHref = (item: ProductItem, postSlug: string) => `${item.url}?utm_source=yusufaiman.me&utm_medium=blog&utm_campaign=${encodeURIComponent(postSlug)}`;

/* ---------------------------------------------------------------------------
 * Markdown → HTML
 * ------------------------------------------------------------------------- */

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const parseAttrs = (text = "") => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const headingId = (text: string) => text.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "section";
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const CALLOUT_LABEL: Record<string, string> = { tip: "Tip", note: "Note", warning: "Warning" };

export function productCardHtml(item: ProductItem, postSlug: string, variant: "inline" | "end" = "inline") {
  const media = item.image
    ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async" />`
    : `<span aria-hidden="true">${escapeHtml(item.title.slice(0, 1))}</span>`;
  return `<a class="blog-product is-${variant}" href="${escapeHtml(productHref(item, postSlug))}" data-track="buy_click" data-track-type="${item.type}" data-track-slug="${escapeHtml(item.slug)}" data-track-title="${escapeHtml(item.title)}">`
    + `<span class="blog-product-media">${media}</span>`
    + `<span class="blog-product-body"><span class="blog-product-kind">${escapeHtml(item.kind)}</span><strong>${escapeHtml(item.title)}</strong>`
    + (item.text ? `<span class="blog-product-text">${escapeHtml(item.text)}</span>` : "")
    + `<span class="blog-product-foot"><b>${escapeHtml(item.price)}</b><span class="blog-product-cta">${escapeHtml(item.cta)} <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></span></a>`;
}

export type Heading = { id: string; text: string; level: 2 | 3 };
export type Faq = { question: string; answer: string };
export type Rendered = { html: string; headings: Heading[]; faq: Faq[]; inlineProducts: string[] };

/** Article HTML plus its table of contents and FAQ (an H2 "FAQ" followed by H3 questions). */
export function renderArticle(markdown: string, catalog: Map<string, ProductItem>, postSlug: string): Rendered {
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  const inlineProducts: string[] = [];

  const product: TokenizerAndRendererExtension = {
    name: "product",
    level: "block",
    start: (src) => src.match(/^ {0,3}:::product\b/m)?.index,
    tokenizer(src) {
      const match = /^ {0,3}:::product(?:\s+\{([^}]*)\})?\s*:::(?:\n|$)/.exec(src);
      if (match) return { type: "product", raw: match[0], attrs: parseAttrs(match[1]) };
    },
    renderer(token) {
      const { type, slug } = token.attrs as { type?: string; slug?: string };
      const item = catalog.get(`${type}:${slug}`);
      if (!item) return "";
      inlineProducts.push(`${type}:${slug}`);
      return productCardHtml(item, postSlug);
    },
  };

  const callout: TokenizerAndRendererExtension = {
    name: "callout",
    level: "block",
    start: (src) => src.match(/^ {0,3}:::callout\b/m)?.index,
    tokenizer(src) {
      const match = /^ {0,3}:::callout(?:\s+\{([^}]*)\})?[ \t]*\n([\s\S]*?)\n {0,3}:::[ \t]*(?:\n|$)/.exec(src);
      if (!match) return;
      const token = { type: "callout", raw: match[0], attrs: parseAttrs(match[1]), tokens: [] as Tokens.Generic[] };
      this.lexer.blockTokens(match[2].trim(), token.tokens);
      return token;
    },
    renderer(token) {
      const type = CALLOUT_LABEL[(token.attrs as { type?: string }).type ?? ""] ? (token.attrs as { type: string }).type : "tip";
      return `<aside class="blog-callout is-${type}"><p class="blog-callout-label">${CALLOUT_LABEL[type]}</p>${this.parser.parse(token.tokens ?? [])}</aside>`;
    },
  };

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    extensions: [product, callout],
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        let id = headingId(inner);
        const n = used.get(id) ?? 0;
        used.set(id, n + 1);
        if (n) id = `${id}-${n + 1}`;
        if (depth === 2 || depth === 3) headings.push({ id, text: plain(inner), level: depth });
        const level = Math.min(Math.max(depth, 2), 4); // the page has the only h1
        return `<h${level} id="${id}"><a class="blog-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${level}>\n`;
      },
      image({ href, title, text }) {
        const caption = title ? `<figcaption>${escapeHtml(title)}</figcaption>` : "";
        return `<figure class="blog-figure"><img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async" />${caption}</figure>`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        let external = false;
        try { const url = new URL(href, siteUrl); external = !/(^|\.)yusufaiman\.me$/.test(url.hostname); } catch { /* relative */ }
        return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${external ? ' target="_blank" rel="noopener"' : ""}>${inner}</a>`;
      },
      // Articles come from the admin only, but raw HTML is still shown as text, never run.
      html({ text }) { return escapeHtml(text); },
      table(token) {
        const head = token.header.map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`).join("");
        const body = token.rows.map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join("")}</tr>`).join("");
        return `<div class="blog-table"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
      },
    },
  });

  const tokens = marked.lexer(markdown);
  const faq = extractFaq(tokens, marked);
  const html = marked.parser(tokens);
  return { html, headings, faq, inlineProducts };
}

function extractFaq(tokens: ReturnType<Marked["lexer"]>, marked: Marked): Faq[] {
  const out: Faq[] = [];
  let inFaq = false;
  let current: { question: string; parts: string[] } | null = null;
  const flush = () => { if (current && current.parts.length) out.push({ question: current.question, answer: current.parts.join(" ").trim() }); current = null; };
  for (const token of tokens) {
    if (token.type === "heading") {
      const text = plain(marked.parseInline(token.text) as string);
      if (token.depth === 2) { flush(); inFaq = /\b(faq|frequently asked|questions)\b/i.test(text); continue; }
      if (inFaq && token.depth === 3) { flush(); current = { question: text, parts: [] }; continue; }
    }
    if (inFaq && current && (token.type === "paragraph" || token.type === "list")) current.parts.push(plain(marked.parser([token])));
  }
  flush();
  return out.slice(0, 20);
}

/* ---------------------------------------------------------------------------
 * Helpers for pages
 * ------------------------------------------------------------------------- */

export const fmtDate = (value: string) => new Intl.DateTimeFormat("en-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuala_Lumpur" }).format(new Date(value));

/** Up to `limit` other posts, closest first: same category, shared tags, then newest. */
export function relatedPosts(posts: PostSummary[], post: PostSummary, limit = 3) {
  return posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: (p.category === post.category ? 3 : 0) + p.tags.filter((t) => post.tags.includes(t)).length * 2 }))
    .sort((a, b) => b.score - a.score || +new Date(b.p.publishedAt) - +new Date(a.p.publishedAt))
    .slice(0, limit)
    .map(({ p }) => p);
}

export const postUrl = (slug: string) => `${siteUrl}/blog/${slug}`;
