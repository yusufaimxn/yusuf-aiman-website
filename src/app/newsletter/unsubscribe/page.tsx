import type { Metadata } from "next";
import { HtmlLang } from "@/components/blog/HtmlLang";
import { NewsletterAction } from "@/components/blog/NewsletterAction";

// Opened from the unsubscribe link in every newsletter email: /newsletter/unsubscribe?token=…&lang=ms
export const metadata: Metadata = { title: { absolute: "Newsletter | Yusuf Aiman" }, robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string; lang?: string }> }) {
  const { token = "", lang } = await searchParams;
  const language = lang === "ms" ? "ms" : "en";
  return (
    <main className="container newsletter-page" lang={language}>
      {language !== "en" && <HtmlLang lang={language} />}
      <NewsletterAction mode="unsubscribe" token={token} lang={language} />
    </main>
  );
}
