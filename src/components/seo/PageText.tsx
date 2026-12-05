import type { ReactNode } from "react";
import { EmbedEnhancer } from "@/components/blog/EmbedEnhancer";
import { StructuredData } from "@/components/seo/StructuredData";
import { getCatalog, renderArticle } from "@/lib/blog";
import type { Faq, ItemSeo } from "@/lib/content";

// Text written in the admin for SEO: the main text of an experience or achievement page, and the short text and FAQ
// at the end of the main pages (page_seo). The Markdown goes through the article renderer (lib/blog.ts), so product
// cards, callouts and video or post embeds work here too.

const pad = (n: number) => String(n).padStart(2, "0");

/** A numbered page section, like the project page's. */
export function DetailSection({ id, index, eyebrow, title, children }: { id: string; index?: number; eyebrow: string; title: string; children: ReactNode }) {
  return <section className="about-section" id={id} aria-labelledby={`${id}-title`}>
    <div className="container about-section-inner">
      <header className="about-section-head"><span className="eyebrow">{index ? `${pad(index)} / ` : ""}{eyebrow}</span><h2 id={`${id}-title`}>{title}</h2></header>
      <div className="about-section-body">{children}</div>
    </div>
  </section>;
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return <ol className="about-list page-faq">{faqs.map((f, i) => <li key={i}>
    <span className="about-list-index">{pad(i + 1)}</span><h3>{f.q}</h3>
    {f.a.split(/\n\s*\n/).map((p, j) => <p key={j}>{p}</p>)}
  </li>)}</ol>;
}

export const faqSchema = (faqs: Faq[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Markdown from the admin as article-style HTML. `campaign` tags links to hub products (utm_campaign). */
export async function RichText({ markdown, campaign }: { markdown: string; campaign: string }) {
  if (!markdown.trim()) return null;
  const { html } = renderArticle(markdown, await getCatalog(), campaign);
  return <>
    <div className="blog-prose page-prose" dangerouslySetInnerHTML={{ __html: html }} />
    {html.includes("blog-embed") && <EmbedEnhancer />}
  </>;
}

/** The end of a main page: its text and FAQ from Page SEO, numbered after the page's own sections when `start` is given. */
export async function PageExtras({ seo, campaign, start }: { seo: ItemSeo; campaign: string; start?: number }) {
  if (!seo.content && !seo.faqs.length) return null;
  let index = start;
  return <div className="page-extras">
    {seo.content && <DetailSection id="more" index={index ? index++ : undefined} eyebrow="More" title="In more detail."><RichText markdown={seo.content} campaign={campaign} /></DetailSection>}
    {seo.faqs.length > 0 && <>
      <DetailSection id="faq" index={index} eyebrow="FAQ" title="Questions people ask."><FaqList faqs={seo.faqs} /></DetailSection>
      <StructuredData data={faqSchema(seo.faqs)} />
    </>}
  </div>;
}
