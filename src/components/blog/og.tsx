import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getPost, T, type Lang } from "@/lib/blog";

// The share image of an article (Facebook, LinkedIn, X, WhatsApp…), drawn from its title: /blog/<slug>/og.png and
// /ms/blog/<slug>/og.png. Same look as the site's default share image: white, a black bar on top, Inter and a mono line.
// A JPG or PNG cover is shown on the right; other formats are left out (the image renderer cannot read them).
// The pages point at it with ogImageUrl() from lib/blog.ts.

export const OG_SIZE = { width: 1200, height: 630 };

const asset = (file: string) => readFile(path.join(process.cwd(), file));
let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: "normal" }[]> | null = null;
const loadFonts = () => (fonts ??= Promise.all([
  asset("src/assets/og/Inter-Medium.ttf").then((data) => ({ name: "Inter", data, weight: 500 as const, style: "normal" as const })),
  asset("src/assets/og/Inter-Bold.ttf").then((data) => ({ name: "Inter", data, weight: 700 as const, style: "normal" as const })),
  asset("src/assets/og/JetBrainsMono-Medium.ttf").then((data) => ({ name: "Mono", data, weight: 500 as const, style: "normal" as const })),
]));
let portrait: Promise<string> | null = null;
const loadPortrait = () => (portrait ??= asset("public/logo.png").then((data) => `data:image/png;base64,${data.toString("base64")}`));

// The cover as a data URL, or null when it is missing, slow, too big or not a JPG/PNG: the card is drawn without it.
async function loadCover(url: string | null) {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000), next: { revalidate: 3600 } });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpe?g)/.test(type)) return null;
    const data = Buffer.from(await response.arrayBuffer());
    return data.length <= 4_000_000 ? `data:${type.split(";")[0]};base64,${data.toString("base64")}` : null;
  } catch {
    return null;
  }
}

const titleSize =(title: string, narrow: boolean) => {
  const n = title.length * (narrow ? 1.45 : 1);
  return n <= 38 ? 76 : n <= 60 ? 66 : n <= 85 ? 56 : n <= 115 ? 48 : 42;
};
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export async function articleOgImage(lang: Lang, slug: string) {
  const post = await getPost(slug, lang);
  if (!post) return new Response("Not found", { status: 404 });
  const t = T[lang];
  const title = clip(post.title, 140);
  const [fontData, face, cover] = await Promise.all([loadFonts(), loadPortrait(), loadCover(post.coverUrl)]);
  const mono = { fontFamily: "Mono", fontSize: 20, letterSpacing: "0.14em", textTransform: "uppercase" as const, color: "#71717a" };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#ffffff", color: "#0a0a0a", fontFamily: "Inter" }}>
        <div style={{ height: 10, background: "#0a0a0a", display: "flex" }} />
        <div style={{ flex: 1, display: "flex" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 72px 56px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, ...mono }}>
              <div style={{ width: 10, height: 10, background: "#0a0a0a", display: "flex" }} />
              <span>{`${t.blog} · ${clip(post.category, 28)}`}</span>
            </div>
            <div style={{ display: "flex", fontSize: titleSize(title, Boolean(cover)), fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.045em", paddingRight: cover ? 8 : 40 }}>
              {title}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws plain img tags */}
                <img src={face} width={64} height={64} alt="" style={{ borderRadius: 999, border: "1px solid #e4e4e7", objectFit: "cover" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Yusuf Aiman</span>
                  <span style={{ ...mono, fontSize: 16 }}>{`yusufaiman.me${lang === "en" ? "" : `/${lang}`}/blog`}</span>
                </div>
              </div>
              <span style={{ ...mono, fontSize: 18 }}>{`${post.readingMinutes} ${t.minRead}`}</span>
            </div>
          </div>
          {cover && <div style={{ width: 420, display: "flex", padding: "40px 40px 40px 0" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws plain img tags */}
            <img src={cover} width={380} height={540} alt="" style={{ width: 380, height: 540, objectFit: "cover", borderRadius: 18, border: "1px solid #e4e4e7" }} />
          </div>}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: await fontData,
      // Short cache: the URL carries ?v=<updated time>, so an edited article gets a new image anyway.
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
