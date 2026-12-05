import { LegalPage } from "@/components/seo/LegalPage";
import { PRIVACY_MARKDOWN, PRIVACY_UPDATED } from "@/data/privacy";
import { createPageMetadata } from "@/lib/seo";

// The privacy policy. The text lives in data/privacy.ts.
export const metadata = createPageMetadata({
  title: "Privacy Policy | Yusuf Aiman",
  description: "What yusufaiman.me collects, why, and your rights: anonymous visit statistics, the contact form, an optional newsletter, and no advertising trackers or cookies of its own.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return <LegalPage path="/privacy-policy" name="Privacy Policy" markdown={PRIVACY_MARKDOWN}
    heading={<>Privacy, explained with <em>care.</em></>} text={`What this site collects, why, and what you can do about it. Last updated ${PRIVACY_UPDATED}.`} />;
}
