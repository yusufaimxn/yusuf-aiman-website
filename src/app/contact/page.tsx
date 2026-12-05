import { ArrowUpRight } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { pageMetadata } from "@/lib/page-seo";
import { getPageSeo } from "@/lib/content";
import { PageExtras } from "@/components/seo/PageText";
import { HUB_URL, socialLinks } from "@/data/portfolio";

// Wording in code; the admin's Page SEO screen can override it.
export const generateMetadata = () => pageMetadata("/contact", {
  title: "Contact Yusuf Aiman | Developer in Malaysia",
  description: "Contact Yusuf Aiman for software development opportunities, technical collaborations, professional discussions, and digital projects.",
});

const EMAIL = "myusufaiman05@gmail.com";
const social = (label: string) => socialLinks.find((item) => item.label === label)?.href ?? "";
const handle = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Laid out like About and Resume: the hub hero, then sections with the heading on the left and content on the right.
export default async function ContactPage() {
  const seo = await getPageSeo("/contact");
  const whatsapp = social("WhatsApp");
  const channels = [
    { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
    { label: "WhatsApp", value: `+${whatsapp.replace(/\D/g, "")}`, href: whatsapp },
    { label: "LinkedIn", value: handle(social("LinkedIn")).replace(/^linkedin\.com\/in\//, "in/"), href: social("LinkedIn") },
    { label: "Instagram", value: `@${handle(social("Instagram")).split("/").pop()}`, href: social("Instagram") },
  ].filter((channel) => channel.href);

  return <main className="storefront-home hub-page contact-info">
    <section className="sf-hero"><div className="container sf-hero-inner">
      <div>
        <span className="eyebrow">Contact</span>
        <h1>Let&apos;s <em>talk.</em></h1>
        <p>Open to software development work, collaborations and conversations about technology and digital products.</p>
      </div>
      <ul className="sf-stats contact-stats" aria-label="Ways to reach me">
        {channels.slice(0, 3).map((channel) => <li key={channel.label}>
          <a href={channel.href} target={channel.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer"><strong>{channel.label}</strong><span>{channel.label === "Email" ? "Write to me" : channel.label === "WhatsApp" ? "Message me" : "Connect"}</span></a>
        </li>)}
      </ul>
    </div></section>

    <section className="about-section" id="message" aria-labelledby="message-title">
      <div className="container about-section-inner">
        <header className="about-section-head">
          <span className="eyebrow">01 / Message</span>
          <h2 id="message-title">Send a <em>message.</em></h2>
          <p className="contact-lede">Tell me what you&apos;re working on, what you&apos;re trying to solve, or the opportunity you have in mind. It comes straight to my inbox.</p>
        </header>
        <div className="about-section-body"><ContactForm /></div>
      </div>
    </section>

    <section className="about-section" id="channels" aria-labelledby="channels-title">
      <div className="container about-section-inner">
        <header className="about-section-head">
          <span className="eyebrow">02 / Direct</span>
          <h2 id="channels-title">Other ways to reach me.</h2>
        </header>
        <div className="about-section-body">
          <dl className="about-facts contact-channels">
            {channels.map((channel) => <div key={channel.label}><dt>{channel.label}</dt><dd>
              <a href={channel.href} target={channel.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">{channel.value}<ArrowUpRight size={14} aria-hidden="true" /></a>
            </dd></div>)}
            <div><dt>Based in</dt><dd>Cyberjaya, Selangor, Malaysia</dd></div>
            <div><dt>Resources</dt><dd><a href={HUB_URL} target="_blank" rel="noreferrer">hub.yusufaiman.me<ArrowUpRight size={14} aria-hidden="true" /></a></dd></div>
          </dl>
        </div>
      </div>
    </section>

    <section className="about-section" id="include" aria-labelledby="include-title">
      <div className="container about-section-inner">
        <header className="about-section-head">
          <span className="eyebrow">03 / Good to include</span>
          <h2 id="include-title">Help me help you <em>faster.</em></h2>
        </header>
        <div className="about-section-body">
          <ol className="about-list">
            <li><span className="about-list-index">01</span><h3>What you&apos;re building</h3><p>A website, an app, a business system, or something still taking shape.</p></li>
            <li><span className="about-list-index">02</span><h3>The problem</h3><p>What isn&apos;t working today, and who it affects.</p></li>
            <li><span className="about-list-index">03</span><h3>Timeline</h3><p>When you&apos;d like to start, and any dates that matter.</p></li>
            <li><span className="about-list-index">04</span><h3>Links</h3><p>An existing site, a document or a reference you like.</p></li>
          </ol>
        </div>
      </div>
    </section>
    <PageExtras seo={seo} campaign="contact" />
  </main>;
}
