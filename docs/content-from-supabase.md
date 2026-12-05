# Content from Supabase

Projects, experience, skills, achievements, the About page and the resume are managed in the admin (admin.yusufaiman.me). They are stored in the shared Supabase project, in the `projects`, `experiences`, `skills`, `achievements`, `about_sections` and `resumes` tables.

## How it works

- `src/lib/content.ts` is server-only. Its `getProjects()`, `getExperiences()`, `getSkills()`, `getPublicSkills()`, `getAchievements()`, `getAboutSections()` and `getResume()` read published rows through the Supabase REST API, using the publishable key.
- Responses are cached and revalidated every **60 seconds** (`CONTENT_REVALIDATE`), so an admin edit is visible within about a minute, with no deploy.
- **Fallback**: if the env vars are missing, the request fails, or a table returns no rows, the in-code data is used: `src/data/portfolio.ts`, `src/data/experiences.ts` for experience `src/data/about.ts` for the About page and `src/data/resume.ts` for the resume.
- **Skill logos**: `skills.logo_url` (uploaded in the admin) replaces the built-in icon. Without one, `lib/skill-icons.tsx` gives the brand mark in its brand colour (black/white marks use the text colour), and capabilities a fixed colour from a small palette.
- **Resume PDF**: `/resume/pdf` (`app/resume/pdf/route.tsx`, `@react-pdf/renderer`) builds an A4 PDF from the featured resume and sends it as a download; the Download button links to it, or to the PDF uploaded in the Resume builder when there is one.
- **Project pages**: every project has `/projects/<slug>` (`app/projects/[slug]/page.tsx`). The card fields come from the project row; the page sections (overview, challenge, goals, solution, features, stack, architecture, role, process, insights, outcome, gallery, links) come from `projects.details`, loaded per page by `getProjectDetails()`. Empty sections are left out. In-code fallback: `src/data/project-details.ts`. The admin requires role, year, overview, solution, 2+ features and 1+ outcome before a project can be published.
- Pages fetch on the server and pass plain data to client components as props:
  - the home page (About intro and facts, featured projects, roles, achievements, resume toolkit);
  - the **Work catalogue** (`components/work/WorkCatalog.tsx`, loaded by `WorkPage.tsx`);
  - the header search, which gets a small search index from `layout.tsx`.
- **Work catalogue**: `/projects`, `/experience`, `/skills` and `/achievements` are one page laid out like the hub home (hero stats, sticky tabs, Category and Sort dropdowns, hub cards). Each URL opens its own tab; switching tabs uses `history.pushState`. Categories in the filter come from the data, so a new category added in the admin shows up by itself. In the header, all four are the single "Work" tab.
- **Project SEO**: `getProjectSeo()` reads `seo_title`, `seo_description`, `focus_keyword`, `faqs` and `noindex` (migration `20261210000000_item_seo.sql`, edited in the admin's SEO card). The page uses them for its title, description, keywords and robots, shows the FAQ as its own section and sends it as FAQPage data. Empty fields keep the page's own wording.
- **Experience and achievement pages**: `/experience/<slug>` and `/achievements/<slug>` (`components/work/WorkEntry.tsx`) show one entry: hero, Overview (the admin's `content` as Markdown, else the short description), skills (experience), FAQ and related entries, with breadcrumb and FAQ data. `getItemSeo("experiences" | "achievements", slug)` reads their SEO fields (migration `20261211000000_portfolio_seo.sql`). Cards on Home and the Work tabs link to these pages.
- **Main pages**: `getAllPageSeo()` reads `page_seo` (admin → Page SEO). `pageMetadata()` (`lib/page-seo.ts`) lets its title, description, keyword and noindex override each page's metadata; `PageExtras` (`components/seo/PageText.tsx`) adds the page text (“In more detail”) and the FAQ near the end of the page. With no row, or before the migration, pages keep their own wording.
- **Sitemap**: leaves out projects, experience, achievements and main pages marked noindex (`getNoindexSlugs`).
- **New projects** created in the admin get a page at `/projects/<slug>` on first visit (`dynamicParams`).
- **Case studies** stay in `src/data/project-case-studies.ts`. A project without one uses the generic layout.
- **New categories** created in the admin appear as extra filters after the built-in ones.

## Still from code

Navigation and social links still come from code.

## About page

`/about` is built from `about_sections`, one row per section, in admin order. The `hero` row fills the top (title, paragraph, stats); every other row becomes a section and a pill in the sticky bar (its small label). Kinds: `text` (paragraphs separated by a blank line), `facts` (label and value rows), `timeline` (period, title, subtitle, description), `list` (numbered points). In titles, `*words*` become the italic accent. The shapes are documented at the top of `src/data/about.ts`. The resume's skill and project links do too.

## Environment

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key (read-only; RLS only exposes published rows) |

Set both in `.env.local` and in Vercel → Settings → Environment Variables. Never use the secret or `service_role` key.

## Resume

`/resume` shows the featured published row of `resumes` (or the first published one), built in the admin's Resume builder. `getResume()` looks up the picked experience, projects, achievements and skills by slug in their own tables, so a renamed project or updated period shows on the resume too; picks that are missing or unpublished are skipped. Experience and projects use the resume's own bullet points, or their short description when there are none. Skills are grouped by their category.

The page is a standard resume (header, summary, experience, projects, education, skills, achievements, additional). **Download PDF** opens the uploaded PDF when the resume has one; otherwise it prints the page, and the print styles in `globals.css` turn it into a plain black-on-white A4 document.

## Blog

Articles are written in the admin (`/blog`) and stored in `blog_posts` as Markdown. `src/lib/blog.ts` reads them, refreshing every 60 seconds, and renders them with `marked`.

- **Pages**:
  - `/blog`: the featured article, then the rest, with topic chips.
  - `/blog/category/<slug>`: one topic.
  - `/blog/<slug>`: the article. It has a sticky "On this page" list, product cards, a closing "Take the next step" section, share links, an author box and related articles.
  - `/blog/rss.xml`: the RSS feed.
- **Visibility**: Supabase only returns published articles whose `published_at` has passed. A scheduled article appears by itself within a minute of its time.
- **Custom blocks**:
  - `:::product {type slug} :::` becomes a card linking to the hub item, with `utm_source=yusufaiman.me&utm_medium=blog&utm_campaign=<slug>` (`ms/<slug>` for a Malay article).
  - `:::callout {type} … :::` becomes a highlighted note.
  - `:::embed {url caption} :::` becomes a YouTube video or a social post (`src/lib/embeds.ts`). YouTube shows its thumbnail and loads the player on click; Instagram, Facebook, Threads, LinkedIn and TikTok load the platform's own embed lazily, with a "View on …" link. X and other links show as a link card. `EmbedEnhancer.tsx` handles the click and Instagram's height.
  - Products that are missing from the hub or unpublished are left out. The closing section skips products already shown in the text. Raw HTML in an article is shown as text, never run.
- **Selling**: clicks on product cards are recorded as `buy_click` (with the item type) in `site_events`, so they show in the admin dashboard.
- **SEO**:
  - The title and description come from the SEO fields, or else from the title and summary.
  - Open Graph is `type: article`, with published and modified times, section and tags.
  - **Share image**: each article gets its own 1200×630 card at `/blog/<slug>/og.png` (and `/ms/blog/<slug>/og.png`), drawn by `components/blog/og.tsx` with `next/og`. It shows the topic, title, author and reading time in the site's style, with the cover on the right when it is a JPG or PNG. Open Graph, X and the schema point at it with `?v=<last saved>`, so an edited article gets a fresh image. Fonts are in `src/assets/og/` (Inter and JetBrains Mono, OFL); `next.config.ts` ships them with the route.
  - Each article has BlogPosting and BreadcrumbList JSON-LD. It gets FAQPage too when it has an H2 "FAQ" followed by at least two H3 questions. `/blog` adds a Blog schema.
  - The sitemap lists `/blog`, each topic, and each article that is not noindex (with its cover).
- **Newsletter**: a sign-up box (`components/blog/NewsletterForm.tsx`, words in `lib/newsletter.ts`) at the end of every article and on the blog index, in the page's language.
  - **Popup** (`components/blog/NewsletterPopup.tsx`): a small card at the bottom right (a sheet on phones). It appears once per visit, when the reader is halfway through an article or after 20 seconds on the index, and not while the box at the end is on screen. Closing it keeps it away for 14 days (`ya-newsletter-dismissed` in localStorage). A sign-up sets `ya-newsletter` = `subscribed`, and it never shows again.
  - It posts to `/api/newsletter`. The route rate-limits with Upstash (6 per 10 minutes per visitor), drops honeypot hits, and calls the Supabase Edge Function `newsletter`, which stores the address and emails a confirmation link (double opt-in).
  - The hub's download box uses the same route. CORS allows `https://hub.yusufaiman.me` and `localhost:5173`.
  - `/newsletter/confirm` and `/newsletter/unsubscribe` (noindex) handle the links in those emails. `?lang=ms` shows them in Malay.
  - A sign-up is recorded as `newsletter_signup` in `site_events` (no address).
  - Setup and the admin list: `ADMIN-YUSUF-AIMAN/README.md` → Newsletter.
- **Bahasa Melayu**:
  - Malay articles (`lang = ms`) have their own pages: `/ms/blog`, `/ms/blog/category/<slug>`, `/ms/blog/<slug>` and `/ms/blog/rss.xml`. English stays at `/blog`.
  - The route files in `src/app/blog` and `src/app/ms/blog` are thin. The page code for both languages is in `src/components/blog/pages.tsx`, and the UI words are in the `T` dictionary in `src/lib/blog.ts` (product card words, callout labels and dates too).
  - An English article and its Malay edition are linked by `translation_of` (either direction). When both exist, each page gets hreflang `en`, `ms` and `x-default` (English), a "Read in English / Baca dalam Bahasa Melayu" link, and the sitemap lists both as alternates. The blog index pages also link each other.
  - Malay pages set `lang="ms"` on the page, `og:locale` `ms_MY` and `inLanguage: ms` in the schema. An FAQ section can be headed "Soalan Lazim".

## SEO

- **Primary domain**: `siteUrl` in `src/lib/seo.ts` is `https://www.yusufaiman.me`; the apex redirects there. Canonicals, the sitemap, robots and schema all use it.
- **Metadata per page**: every page builds its metadata with `createPageMetadata`. Project pages also pass:
  - the cover as the share image;
  - the technologies as keywords;
  - a description topped up from the overview when the card text is short.
- **Share image**: `public/og-image.png` (face logo, 1200×630) replaced the old "YA" `opengraph-image.tsx`. Favicons come from `src/app/icon.png`, `apple-icon.png` and `favicon.ico`.
- **Structured data**:
  - Person and WebSite on every page;
  - ProfilePage on `/about`;
  - CreativeWork (with image and `dateCreated`) plus BreadcrumbList on project pages.
- **`sitemap.ts`**: `lastModified`, `changeFrequency`, priority, and cover images for projects.
- **`robots.ts`**: blocks only `/api/` (Google needs `/_next/` to render). Preview deployments are blocked entirely.
- **One h1 per page**: the resume document's name is an `h2.resume-name`.

## Analytics

`components/analytics/Tracker.tsx` (in the root layout) records events for the admin dashboard.
- **What it records:**
  - page views (on every route change);
  - clicks on links marked `data-track` (the resume download);
  - outbound links;
  - contact form sends, by enquiry type only (from `ContactForm`);
  - blog product-card clicks (`buy_click`), and `article_read` when a reader reaches the end of an article after at least 10 seconds (`components/blog/ReadTracker.tsx`).
- **How it is sent:** with `sendBeacon` to `/api/track`. That route checks the event, drops bots, and inserts into Supabase `site_events` (site `portfolio`) with the server-side publishable key.
- **What is stored:** no IP, user agent or personal data. Each event carries:
  - a random per-tab session id;
  - the referring domain (on the first page of a visit only);
  - the campaign the visit arrived by, as `<utm_medium>:<utm_campaign>`, kept for the tab's visit (only when the link had one);
  - the device class.
- **Blog → hub:** links from an article to the hub carry `utm_medium=blog&utm_campaign=<slug>` (`ms/<slug>` for Malay; `blogUtm()` in `lib/blog.ts`). The hub stores that as campaign `blog:<slug>`, so the admin can credit hub downloads, buy clicks and enquiries to the article (`blog_stats`).
- **What is skipped:** only *.yusufaiman.me records.
- **Excluding your own visits:** `?notrack=1` turns tracking off in that browser.
