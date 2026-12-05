// The portfolio's privacy policy (/privacy-policy), as Markdown rendered like a blog article.
// It describes what the code does: keep it true when tracking (components/analytics/Tracker.tsx, app/api/track),
// the contact form (app/api/contact), the newsletter, embeds or the services behind the site change, and update
// PRIVACY_UPDATED. The hub has its own copy (HUB-YUSUF-AIMAN/src/data/privacy.js).
export const PRIVACY_UPDATED = "5 December 2026";
export const PRIVACY_EMAIL = "myusufaiman05@gmail.com";

export const PRIVACY_MARKDOWN = `
This policy explains what yusufaiman.me (my portfolio and blog) collects when you use it, why, and what you can do about it. The site is run by me, Yusuf Aiman, an individual based in Cyberjaya, Malaysia. I handle personal data in line with Malaysia's Personal Data Protection Act 2010 (PDPA).

## The short version

- You can read everything on this site without giving any personal details.
- I count visits anonymously to see which pages and articles help people. No names, no IP addresses, no advertising trackers.
- If you write to me through the contact form, your message comes to my inbox so I can reply.
- If you join the newsletter, I keep your email address only to send it, until you unsubscribe.
- I never sell, rent or share your details for advertising.
- The site sets no cookies of its own.

## What I collect and why

### Visit statistics

When you open a page, finish reading an article, download my resume, follow a link to another site, tap a product in an article, send the contact form or join the newsletter, the site records an anonymous event so I can see what is useful and improve it. Each event holds:

- what happened, and on which page or item;
- a random visit ID that lives only in your browser tab and is deleted when you close it;
- the website you came from (the domain only, such as google.com), on the first page of a visit;
- a campaign label, if the link you arrived by has one;
- your device type: mobile, tablet or desktop;
- the date and time.

These events do not include your IP address, name, email, precise location or a browser fingerprint, and I cannot use them to identify you. My server reads your browser's name only to leave out search engines and other bots, and does not keep it.

**Turn it off:** open any page with \`?notrack=1\` at the end of the address, for example yusufaiman.me/?notrack=1. Your browser then sends no statistics until you open a page with \`?notrack=0\`.

### Contact form

When you send the contact form, I receive your name, email address, enquiry type and message by email, and you get an automatic copy confirming it arrived. I use them only to reply to you. The message is not saved in the website's database; it stays in my email inbox.

To stop spam, the form allows only a few messages from one connection in a short time. For this, your IP address is used as a counter that expires after 10 minutes.

### Newsletter

If you join the newsletter (on the blog, at the end of an article, or in the sign-up box that may appear while you read), I store:

- your email address and language (English or Malay);
- the page you signed up from;
- whether you have confirmed, and when you subscribed or unsubscribed;
- a random code used in your confirm and unsubscribe links.

You first get one email asking you to confirm, and nothing else is sent until you do. Every newsletter has a one-click unsubscribe link.

## What is stored on your device

The site sets no cookies of its own. It keeps a few small items in your browser's storage so it works the way you left it:

- your light or dark theme, and grid or list view;
- whether you have joined the newsletter, and whether the sign-up box has already been shown or closed, so it does not keep asking;
- the visit ID, the website you came from and the campaign, for the statistics above (in tab storage, cleared when you close the tab);
- your choice to turn statistics off, if you made it.

You can clear these at any time in your browser settings.

## Services that help run the site

- **Vercel** hosts the website.
- **Supabase** stores the site's content, the newsletter list and the visit statistics, and runs the newsletter.
- **Resend** delivers contact form messages and newsletter emails.
- **Upstash** keeps the short-lived counter that limits contact form spam.
- **Google Fonts** supplies the fonts, so your browser connects to Google to download them.
- **YouTube and social platforms** (Instagram, Facebook, Threads, TikTok, X and LinkedIn): videos and posts embedded in an article load from them. YouTube videos use its privacy-enhanced mode (youtube-nocookie.com). These platforms may set their own cookies and collect data when their content loads.

Like any website, these providers see your IP address when they deliver something to your browser, and may keep it for a short time in their security logs. Some of them process data outside Malaysia. I use established providers that protect the data they handle.

Links to my hub (hub.yusufaiman.me) and to other sites take you to pages with their own privacy policies. The hub's policy is at [hub.yusufaiman.me/privacy-policy](https://hub.yusufaiman.me/privacy-policy).

## How long I keep it

- **Visit statistics:** kept so I can compare traffic over time. They do not identify you.
- **Contact messages:** in my inbox for as long as needed to deal with your enquiry and any work that follows. Ask me and I will delete them.
- **Newsletter:** while you are subscribed. If you unsubscribe, your address stays marked as unsubscribed so you are never emailed again. Ask me and I will delete it completely.

## Your rights

Under the PDPA you can:

- ask what personal data I hold about you, and for a copy of it;
- ask me to correct it;
- withdraw your consent, for example by unsubscribing, and ask me to delete your data;
- ask me to stop using it in a way that causes you damage or distress.

Email me at [${PRIVACY_EMAIL}](mailto:${PRIVACY_EMAIL}) and I will reply within 21 days. If you are not satisfied with my answer, you can complain to Malaysia's Personal Data Protection Commissioner ([pdp.gov.my](https://www.pdp.gov.my)).

## Keeping it safe

The site is served only over HTTPS. The newsletter list and the statistics can be read only by me, through a sign-in protected admin, and the database's access rules stop anyone else from reading them.

## Children

The site is for a general audience and is not aimed at children under 13. If you believe a child has given me their details, contact me and I will delete them.

## Changes

If I change this policy, I will update this page and the date at the top.

## Contact

Questions about this policy or your data: [${PRIVACY_EMAIL}](mailto:${PRIVACY_EMAIL}).
`;
