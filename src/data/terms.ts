// The portfolio's terms of use (/terms), as Markdown rendered like a blog article, like the privacy policy
// (data/privacy.ts). Keep it true when the site changes, and update TERMS_UPDATED.
// The hub has its own terms (HUB-YUSUF-AIMAN/src/data/terms.js).
import { PRIVACY_EMAIL } from "@/data/privacy";

export const TERMS_UPDATED = "5 December 2026";

export const TERMS_MARKDOWN = `
These terms apply when you use yusufaiman.me, my portfolio and blog. The site is run by me, Yusuf Aiman, an individual based in Cyberjaya, Malaysia. By using it you agree to these terms. If you do not agree, please do not use it.

## The short version

- You are welcome to read, link to and quote short parts of my work, with credit.
- Please do not copy whole articles, projects or designs, or present them as your own.
- Articles are for learning and general information, not professional advice.
- Work we do together is covered by its own written agreement.

## My content

Unless stated otherwise, the articles, project write-ups, images, designs and branding on this site belong to me, and they are protected by copyright. You may:

- read and share links to any page;
- quote a short part of an article with a link back to it;
- print or save a page for your own reference.

Please ask me first before republishing an article, translating it, or using my images or designs elsewhere. Names and logos of other products, companies and clients belong to their owners and are shown only to describe my work.

## Projects and experience

Project pages describe work I have done, sometimes for clients or employers. Some details are left out or simplified to protect their confidentiality. Screenshots and results show the work at a point in time and may differ from the product today.

## Articles and accuracy

I write to make technology easier to understand. I keep articles as accurate and up to date as I can, but technology changes quickly and mistakes happen. The site and its content are provided “as is”. Check important decisions, especially on security, money or legal matters, with a qualified professional. If you spot an error, please tell me.

Some articles link to resources, courses, apps or services on my hub (hub.yusufaiman.me). Buying them is covered by the [hub's terms](https://hub.yusufaiman.me/terms).

## Working with me

The contact form and my resume are a way to start a conversation, not an offer. Any project, job or collaboration we agree on is covered by its own written quotation, contract or agreement, which applies ahead of these terms.

## Links to other sites

This site links to other websites and social platforms. I do not control them and I am not responsible for their content or how they handle your data.

## Using the site fairly

Please do not misuse the site: no attempts to break, overload or get around its security, no spam through the contact form or newsletter, no automated copying of its content, and no use of it for anything unlawful.

## Liability

As far as the law allows, I am not liable for indirect losses, or for losses caused by relying on the site's content, by other websites, or by events outside my control. Nothing in these terms limits rights you have under Malaysian law that cannot be limited.

## Privacy

How this site handles your data is explained in the [Privacy Policy](/privacy-policy).

## Changes

I may update these terms from time to time. The date at the top shows the latest version.

## Law

These terms are governed by the laws of Malaysia.

## Contact

Questions about these terms: [${PRIVACY_EMAIL}](mailto:${PRIVACY_EMAIL}).
`;
