import { cache } from "react";
import { Marked, type Tokens, type TokenizerAndRendererExtension } from "marked";
import { CONTENT_REVALIDATE } from "@/lib/content";
import { hubUrl, siteUrl } from "@/lib/seo";
import { parseEmbed, youtubeThumb } from "@/lib/embeds";

/*
 * Blog articles, written in the admin (admin.yusufaiman.me/blog) and stored in Supabase blog_posts.
 * Row-level security only returns published posts whose published_at has passed, so scheduled posts
 * appear on their own within CONTENT_REVALIDATE seconds of their time.
 *
 * content is Markdown plus two blocks (see ADMIN-YUSUF-AIMAN/supabase/migrations/20261206000000_blog.sql):
 *   :::product {type="course" slug="x"} :::      a card for a hub item, linked to the hub
 *   :::callout {type="tip"} … :::                 a highlighted note
 *   :::embed {url="…" caption="…"} :::          a YouTube video or a social post (lib/embeds.ts)
 *
 * Languages: English at /blog, Bahasa Melayu at /ms/blog. Two articles are translations of each other when
 * one's translation_of is the other's id; their pages link to each other with hreflang.
 */

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

export type Lang = "en" | "ms";
export const LANGS: Lang[] = ["en", "ms"];

/** Words on the blog pages, per language. Article text itself comes from the admin. */
export const T = {
  en: {
    locale: "en-MY", ogLocale: "en_MY", languageName: "English", home: "Home", blog: "Blog", category: "Category",
    indexTitle: "Guides & notes.", indexIntro: "Plain-English guides on websites, apps and business software: what things cost, how to build them and what I learned shipping real projects.",
    categoryIntro: (name: string) => `Every article on ${name.toLowerCase()}, newest first.`,
    articles: "Articles", topics: "Topics", all: "All", minRead: "min read", read: "Read", updated: "Updated", onThisPage: "On this page", sections: "sections",
    emptyTitle: "First articles are on the way.", emptyText: "Guides on building websites, apps and business systems. In the meantime, browse the resources, courses and apps on the hub.", visitHub: "Visit the hub",
    hubEyebrow: "Hub", hubTitle: "Ebooks, courses, apps and services.", hubText: "Everything from these articles, ready to use: templates, step-by-step courses and done-for-you builds.", browseHub: "Browse the hub",
    readyEyebrow: "Ready when you are", recommended: "Recommended", nextStep: "Take the next step.", furtherStep: "Take it further.",
    share: "Share", writtenBy: "Written by Yusuf Aiman", authorBio: "Full-stack developer and founder of Omni Systems Technology in Cyberjaya. I build websites, apps and business systems, and write about what I learn along the way.",
    workWithMe: "Work with me", keepReading: "Keep reading", moreArticles: "More articles.", tags: "Tags", switchTo: "Baca dalam Bahasa Melayu", otherIndex: "Bahasa Melayu",
    callout: { tip: "Tip", note: "Note", warning: "Warning" } as Record<string, string>,
    viewOn: (platform: string) => `View on ${platform}`, playVideo: "Play video", openLink: "Open link",
  },
  ms: {
    locale: "ms-MY", ogLocale: "ms_MY", languageName: "Bahasa Melayu", home: "Utama", blog: "Blog", category: "Kategori",
    indexTitle: "Panduan & catatan.", indexIntro: "Panduan mudah tentang laman web, aplikasi dan perisian perniagaan: berapa kosnya, cara membinanya dan apa yang saya pelajari daripada projek sebenar.",
    categoryIntro: (name: string) => `Semua artikel tentang ${name.toLowerCase()}, yang terbaru dahulu.`,
    articles: "Artikel", topics: "Topik", all: "Semua", minRead: "min bacaan", read: "Baca", updated: "Dikemas kini", onThisPage: "Kandungan", sections: "bahagian",
    emptyTitle: "Artikel pertama akan datang.", emptyText: "Panduan membina laman web, aplikasi dan sistem perniagaan. Sementara itu, lihat sumber, kursus dan aplikasi di hub.", visitHub: "Lawati hub",
    hubEyebrow: "Hub", hubTitle: "Ebook, kursus, aplikasi dan servis.", hubText: "Semua yang disebut dalam artikel ini, sedia untuk digunakan: templat, kursus langkah demi langkah dan servis siap bina.", browseHub: "Lihat hub",
    readyEyebrow: "Bila anda bersedia", recommended: "Disyorkan", nextStep: "Langkah seterusnya.", furtherStep: "Pergi lebih jauh.",
    share: "Kongsi", writtenBy: "Ditulis oleh Yusuf Aiman", authorBio: "Pembangun full-stack dan pengasas Omni Systems Technology di Cyberjaya. Saya membina laman web, aplikasi dan sistem perniagaan, dan menulis tentang apa yang saya pelajari.",
    workWithMe: "Bekerja dengan saya", keepReading: "Teruskan membaca", moreArticles: "Artikel lain.", tags: "Tag", switchTo: "Read in English", otherIndex: "English",
    callout: { tip: "Tip", note: "Nota", warning: "Amaran" } as Record<string, string>,
    viewOn: (platform: string) => `Lihat di ${platform}`, playVideo: "Main video", openLink: "Buka pautan",
  },
} as const;

/** /blog for English, /ms/blog for Malay. */
export const blogPath = (lang: Lang) => (lang === "ms" ? "/ms/blog" : "/blog");
export const postPath = (slug: string, lang: Lang = "en") => `${blogPath(lang)}/${slug}`;

export type PostSummary = {
  id: string;
  lang: Lang;
  translationOf: string | null;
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
  id: string; lang: Lang; translation_of: string | null; slug: string; title: string; excerpt: string; content?: string; cover_url: string | null; cover_alt: string | null; category: string; tags: string[] | null;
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
  lang: row.lang === "ms" ? "ms" : "en",
  translationOf: row.translation_of ?? null,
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

const LIST_COLUMNS = "id,lang,translation_of,slug,title,excerpt,cover_url,cover_alt,category,tags,reading_minutes,featured,noindex,published_at,updated_at";

/** Published articles in both languages, newest first. */
export const getAllPosts = cache(async (): Promise<PostSummary[]> => {
  const rows = await rest<PostRow>(`blog_posts?select=${LIST_COLUMNS}&status=eq.published&order=published_at.desc&limit=1000`, ["blog_posts"]);
  return rows.map(summary);
});

/** Published articles in one language, newest first. */
export async function getPosts(lang: Lang = "en"): Promise<PostSummary[]> {
  return (await getAllPosts()).filter((post) => post.lang === lang);
}

/** The same article in the other language, if it is published. */
export function translationOf(post: Pick<PostSummary, "id" | "lang" | "translationOf">, all: PostSummary[]) {
  return all.find((p) => p.lang !== post.lang && (p.translationOf === post.id || (post.translationOf !== null && post.translationOf === p.id))) ?? null;
}

export const getPost = cache(async (slug: string, lang: Lang = "en"): Promise<Post | null> => {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const [row] = await rest<PostRow>(`blog_posts?select=*&lang=eq.${lang}&status=eq.published&slug=eq.${slug}&limit=1`, ["blog_posts", `blog:${lang}:${slug}`]);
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

/** An article's generated share image (components/blog/og.tsx). v changes whenever it is saved, so platforms fetch it again. */
export const ogImageUrl = (post: Pick<PostSummary, "slug" | "lang" | "updatedAt">) => `${postUrl(post.slug, post.lang)}/og.png?v=${new Date(post.updatedAt).getTime().toString(36)}`;

/** utm_campaign for links out of an article: its slug, prefixed "ms/" for Malay ones (the same slug can exist in both). */
export const campaignKey = (postSlug: string, lang: Lang = "en") => (lang === "en" ? postSlug : `${lang}/${postSlug}`);
/** A hub link that tells the hub's analytics which article sent the visitor (stored there as campaign "blog:<key>"). */
export const blogUtm = (url: string, postSlug: string, lang: Lang = "en") => `${url}?utm_source=yusufaiman.me&utm_medium=blog&utm_campaign=${encodeURIComponent(campaignKey(postSlug, lang))}`;

/* ---------------------------------------------------------------------------
 * Markdown → HTML
 * ------------------------------------------------------------------------- */

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const parseAttrs = (text = "") => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const headingId = (text: string) => text.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "section";
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
// Product wording in Malay. Titles and descriptions stay as written in the hub.
const MS_WORDS: Record<string, string> = {
  Free: "Percuma", "Coming soon": "Akan datang", Available: "Tersedia", "Get a quote": "Minta sebut harga",
  "Download free": "Muat turun percuma", "Get it": "Dapatkan", "View course": "Lihat kursus", "See the app": "Lihat aplikasi",
  Service: "Servis", Resource: "Sumber", App: "Aplikasi", Ebook: "Ebook",
};
function localise(item: ProductItem, lang: Lang): ProductItem {
  if (lang === "en") return item;
  const word = (text: string) => MS_WORDS[text] ?? text;
  return {
    ...item,
    kind: /\bcourse$/.test(item.kind) ? `Kursus ${item.kind.replace(/\s*course$/, "").replace("Beginner", "pemula").replace("Intermediate", "pertengahan").replace("Advanced", "lanjutan")}`.trim() : word(item.kind),
    price: item.price.startsWith("From ") ? `Dari ${item.price.slice(5)}` : word(item.price),
    cta: word(item.cta),
  };
}

export function productCardHtml(raw: ProductItem, postSlug: string, variant: "inline" | "end" = "inline", lang: Lang = "en") {
  const item = localise(raw, lang);
  const media = item.image
    ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async" />`
    : `<span aria-hidden="true">${escapeHtml(item.title.slice(0, 1))}</span>`;
  return `<a class="blog-product is-${variant}" href="${escapeHtml(blogUtm(item.url, postSlug, lang))}" data-track="buy_click" data-track-type="${item.type}" data-track-slug="${escapeHtml(item.slug)}" data-track-title="${escapeHtml(item.title)}">`
    + `<span class="blog-product-media">${media}</span>`
    + `<span class="blog-product-body"><span class="blog-product-kind">${escapeHtml(item.kind)}</span><strong>${escapeHtml(item.title)}</strong>`
    + (item.text ? `<span class="blog-product-text">${escapeHtml(item.text)}</span>` : "")
    + `<span class="blog-product-foot"><b>${escapeHtml(item.price)}</b><span class="blog-product-cta">${escapeHtml(item.cta)} <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></span></a>`;
}

const ARROW = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PLAY = `<svg viewBox="0 0 68 48" width="68" height="48" aria-hidden="true"><path d="M66.5 7.7a8.6 8.6 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.6 8.6 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.6 8.6 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.6 8.6 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#f00"/><path d="M45 24 27 14v20" fill="#fff"/></svg>`;

/**
 * A YouTube video or social post in an article. Social posts are the platform's own embed (lazy iframe);
 * YouTube is a thumbnail that becomes the player on click (components/blog/EmbedEnhancer.tsx).
 */
export function embedHtml(rawUrl: string, caption = "", lang: Lang = "en") {
  const e = parseEmbed(rawUrl);
  if (!e) return "";
  const t = T[lang];
  const label = caption || (e.platform === "youtube" ? `${e.label} video` : `${e.label} post`);
  const foot = `<figcaption>${caption ? `<span>${escapeHtml(caption)}</span>` : ""}<a href="${escapeHtml(e.url)}" target="_blank" rel="noopener" data-embed-out="${e.platform}">${escapeHtml(e.platform === "link" ? t.openLink : t.viewOn(e.label))} ${ARROW}</a></figcaption>`;
  let media = "";
  if (e.platform === "youtube" && e.id) {
    media = `<div class="blog-embed-frame"><button type="button" class="blog-embed-play" data-src="${escapeHtml(e.src!)}" data-title="${escapeHtml(label)}" aria-label="${escapeHtml(`${t.playVideo}: ${label}`)}">`
      + `<img src="${youtubeThumb(e.id)}" alt="" loading="lazy" decoding="async" /><span class="blog-embed-playicon">${PLAY}</span></button></div>`;
  } else if (e.src) {
    media = `<div class="blog-embed-frame"><iframe src="${escapeHtml(e.src)}" title="${escapeHtml(label)}" loading="lazy" height="${e.height}" scrolling="no" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  } else {
    let host = e.url;
    try { host = new URL(e.url).hostname.replace(/^www\./, ""); } catch { /* keep the url */ }
    media = `<a class="blog-embed-card" href="${escapeHtml(e.url)}" target="_blank" rel="noopener"><span class="blog-embed-card-kind">${escapeHtml(e.platform === "link" ? host : e.label)}</span><strong>${escapeHtml(caption || (e.platform === "link" ? e.url : t.viewOn(e.label)))}</strong></a>`;
    return `<figure class="blog-embed is-card">${media}</figure>`;
  }
  return `<figure class="blog-embed is-${e.platform}${e.vertical ? " is-vertical" : ""}">${media}${foot}</figure>`;
}

export type Heading = { id: string; text: string; level: 2 | 3 };
export type Faq = { question: string; answer: string };
export type Rendered = { html: string; headings: Heading[]; faq: Faq[]; inlineProducts: string[] };

/** Article HTML plus its table of contents and FAQ (an H2 "FAQ" followed by H3 questions). */
export function renderArticle(markdown: string, catalog: Map<string, ProductItem>, postSlug: string, lang: Lang = "en"): Rendered {
  const CALLOUT_LABEL = T[lang].callout;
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
      return productCardHtml(item, postSlug, "inline", lang);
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

  const embed: TokenizerAndRendererExtension = {
    name: "embed",
    level: "block",
    start: (src) => src.match(/^ {0,3}:::embed\b/m)?.index,
    tokenizer(src) {
      const match = /^ {0,3}:::embed(?:\s+\{([^}]*)\})?\s*:::(?:\n|$)/.exec(src);
      if (match) return { type: "embed", raw: match[0], attrs: parseAttrs(match[1]) };
    },
    renderer(token) {
      const { url = "", caption = "" } = token.attrs as { url?: string; caption?: string };
      return embedHtml(url, caption, lang);
    },
  };

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    extensions: [product, callout, embed],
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
      if (token.depth === 2) { flush(); inFaq = /\b(faq|frequently asked|questions|soalan lazim|soalan)\b/i.test(text); continue; }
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

export const fmtDate = (value: string, lang: Lang = "en") => new Intl.DateTimeFormat(T[lang].locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuala_Lumpur" }).format(new Date(value));

/** Up to `limit` other posts, closest first: same category, shared tags, then newest. */
export function relatedPosts(posts: PostSummary[], post: PostSummary, limit = 3) {
  return posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: (p.category === post.category ? 3 : 0) + p.tags.filter((t) => post.tags.includes(t)).length * 2 }))
    .sort((a, b) => b.score - a.score || +new Date(b.p.publishedAt) - +new Date(a.p.publishedAt))
    .slice(0, limit)
    .map(({ p }) => p);
}

export const postUrl = (slug: string, lang: Lang = "en") => `${siteUrl}${postPath(slug, lang)}`;
