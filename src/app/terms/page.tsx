import { LegalPage } from "@/components/seo/LegalPage";
import { TERMS_MARKDOWN, TERMS_UPDATED } from "@/data/terms";
import { createPageMetadata } from "@/lib/seo";

// The terms of use. The text lives in data/terms.ts.
export const metadata = createPageMetadata({
  title: "Terms of Use | Yusuf Aiman",
  description: "How you can use yusufaiman.me: reading, sharing and quoting my articles and project write-ups, working with me, and the limits of the site's content.",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalPage path="/terms" name="Terms of Use" markdown={TERMS_MARKDOWN}
    heading={<>Simple terms for a <em>clear experience.</em></>} text={`How you can use this site and its content. Last updated ${TERMS_UPDATED}.`} />;
}
