import type { ReactNode } from "react";
import { RichText } from "@/components/seo/PageText";
import { StructuredData } from "@/components/seo/StructuredData";
import { createBreadcrumbSchema } from "@/lib/seo";

// A legal page (privacy policy, terms): a short hero, then Markdown from src/data rendered like a blog article.
export function LegalPage({ path, name, heading, text, markdown }: { path: string; name: string; heading: ReactNode; text: string; markdown: string }) {
  return <>
    <StructuredData data={[createBreadcrumbSchema([{ name: "Home", path: "/" }, { name, path }])]} />
    <main className="storefront-home hub-page legal-page">
      <section className="sf-hero"><div className="container sf-hero-inner">
        <div>
          <span className="eyebrow">Legal</span>
          <h1>{heading}</h1>
          <p>{text}</p>
        </div>
      </div></section>
      <section className="container legal-body">
        <RichText markdown={markdown} campaign={path.slice(1)} />
      </section>
    </main>
  </>;
}
