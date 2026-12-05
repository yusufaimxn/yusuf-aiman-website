import type { Metadata } from "next";
import { getPageSeo, type PagePath } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

type PageMeta = Parameters<typeof createPageMetadata>[0];

/** A main page's metadata: the wording in code, overridden by what is set in the admin's Page SEO screen. */
export async function pageMetadata(path: PagePath, base: Omit<PageMeta, "path">): Promise<Metadata> {
  const seo = await getPageSeo(path);
  return createPageMetadata({
    ...base,
    path,
    title: seo.seoTitle || base.title,
    description: seo.seoDescription || base.description,
    noIndex: seo.noindex || base.noIndex,
    keywords: [seo.focusKeyword, ...(base.keywords ?? [])].filter(Boolean),
  });
}
