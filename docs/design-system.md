# Design system

Since December 2026 the portfolio uses the **same design system as the hub and the admin**. The full reference is `HUB-YUSUF-AIMAN/docs/design-system.md`. This page only notes how it is applied here.

## What is shared with the hub

- **Monochrome tokens**:
  - `--bg`, `--surface`, `--muted-bg`, `--line`, `--line-strong`;
  - `--fg`, `--fg-2`, `--fg-3`;
  - `--inv-bg` and `--inv-fg`.

  These are light by default. `html[data-theme="dark"]` swaps them.
- **Theme**: the toggle saves the choice in `localStorage` under `yusuf-theme`, the same key as the hub. The inline script in `layout.tsx` applies it before paint.
- **Type**:
  - **Inter** for UI and headings (700, letter-spacing −0.055em);
  - **Playfair Display italic** for accents, such as "that *work.*" or "my *journey.*";
  - **JetBrains Mono** for eyebrows, labels and data.
- **Brand**: the avatar `public/logo.png` and **yusufaimxn**, in the header and the footer. `src/app/icon.png` and `apple-icon.png` are generated from the same logo.
- **Header**: built like the hub's header (`SiteHeader.tsx`, `HeaderSearch.tsx`).
  - **Top row**: the brand on the left, and the search field in the true centre. The search shows grouped suggestions (pages, projects, skills) as you type. `/` or ⌘K focuses it, and Enter opens the best match.
  - **On the right**: a "Hub ↗" pill (`.header-hub`, links to `HUB_URL` in `data/portfolio.ts`, opens in a new tab) and the theme toggle.
  - **Page tabs**: a second row styled like the hub's tab bar. Each page is a pill, and the active one is inverted. On phones the row scrolls sideways.
  - **Phones (≤900px)**: the search hides behind a button and opens as its own row.
  - **Sticky side panels** use `top: 150px` to clear the two-row header.
- **Home** (`app/page.tsx`) summarises the other pages instead of making its own claims: the hero line and the at-a-glance facts come from About, selected projects (the Work catalogue's `ProjectCard`, featured first), roles and achievements from Work, and the toolkit from the featured Resume's skills. Selected work is a full-width section (`.home-wide`); each section head has a `.home-more` link to the full page.
- **Page layout** (Home, About, Resume, Contact): the hub hero (`.sf-hero`, eyebrow, h1 with an italic `<em>`, stats on the right), then `.about-section` blocks with a sticky heading on the left (4fr) and content on the right (8fr). About and Resume add the sticky `SectionNav`. Contact puts the form in section 01, the direct channels as an `.about-facts` list in 02, and an `.about-list` of what to include in 03; its form styles live in the "Contact" block of `globals.css`.
- **Buttons**: pills. The primary button is inverted; the secondary is a surface with a strong border.
- **Cards**: hairline border and a 16px radius. On hover they lift 3px and the border turns `--fg`.
- **Mono card**: `components/shared/MonoCard.tsx` is the one card for every text card on the site, on all of these pages: achievements, home, about, experience, skills, resume and case study. It takes `children` for chips (`.mono-card-chips`), lists (`.mono-card-list`) and notes (`.mono-card-note`).
  - **Cards with their own structure** get the same skin from the "Every other card and panel" block at the end of `globals.css`. These are project cards with covers, stat cards, tabs, panels and expandable domain cards.
  - **The skin**: a hairline border, a 16px radius, a mono head row with a hairline under it, and no gradients, glows or arcs.
  - **Projects without a cover** show a grey monogram of their initials.
  - **Top**: a mono index and label, with a hairline under them.
  - **Middle**: the title and text, sitting low in the card.
  - **Bottom**: an optional ruled footer (organization and year).
  - It has no icons and no decorative arcs. Use it for any new card of this kind.
- **Rule**: no tinted glows or colour accents. Colour only comes from content, such as project cover images.

## How it is built

`src/app/globals.css` keeps its older component styles, but they now run on the hub tokens:

- **Token mapping**: the old token names are mapped onto the hub ones (`--blue` → `--fg`, `--muted` → `--fg-2`, `--faint` → `--fg-3`, and so on). Every hard-coded accent colour was replaced with a grey or a token.
- **Hub design layer**: the block at the end of the file restyles the shared pieces: header, buttons, eyebrows, headings, cards, filters, footer and command palette. It sits last on purpose, so it wins over the older rules.

- **Work catalogue**: the hub's catalogue CSS (`sf-*`, `svc-*`, `app-card*`, `application-logo*`) is copied unchanged near the end of the file, followed by a small "Portfolio glue" block (sticky offset `--site-header-h`, which `SiteHeader` measures, and the `menu-in` keyframe). To refresh it from the hub, copy the rules again in their original order: a later desktop rule must keep overriding an earlier mobile one, exactly as in the hub.

**When adding styles**:

- use the tokens, never a raw hex value;
- put new shared rules in the hub design layer.

## Gotcha

Do not run `next build` while `next dev` is running in the same folder. Both write to `.next`, and the dev server starts returning 404s for its chunks. Stop the dev server first, or delete `.next` and restart it afterwards.
